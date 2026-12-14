"""Week 26 helper: reliable async pipeline in pure Python (stdlib only).

Real/runnable, in-memory: at-least-once queue with ack/nack, capped
exponential backoff + jitter, an idempotency-key store that suppresses
duplicate side effects, a DLQ with deliberate replay, a token-bucket rate
limiter and a circuit-breaker state machine. The provider is a scripted
mock returning 429/500 by script -- no network, no API keys, no real
charges. Delays are *computed and recorded*; the worker's ``sleep_fn``
defaults to a no-op so demos stay fast (inject ``time.sleep`` in real use).

Roadmap key model: Reliable async = queue + retry policy + idempotency +
DLQ + observability. Remove one and failure becomes data loss or duplication.
"""

from __future__ import annotations

import math
import random
import time
import uuid
from collections import deque
from dataclasses import dataclass, field


# --------------------------------------------------------------------------
# Errors and the scripted mock provider
# --------------------------------------------------------------------------

class ProviderError(Exception):
    def __init__(self, status, message=""):
        self.status = int(status)
        super().__init__(message or f"provider error {status}")

    @property
    def retryable(self):
        return self.status == 429 or 500 <= self.status < 600


class CircuitOpenError(Exception):
    pass


class MockProvider:
    """Scripted provider: consumes one scripted outcome per call.

    Script entries: ``"ok"``, ``429``, ``500``, or ``("ok", latency_ms)``.
    When the script runs out the provider returns ``"ok"``. Latencies in the
    script are *recorded* (not slept) so p95 demos stay deterministic.
    """

    def __init__(self, script=None, default_latency_ms=5.0):
        self._script = deque(script or [])
        self.default_latency_ms = float(default_latency_ms)
        self.calls = 0
        self.call_log = []

    def call(self, payload):
        self.calls += 1
        outcome = self._script.popleft() if self._script else "ok"
        latency = self.default_latency_ms
        if isinstance(outcome, tuple):
            outcome, latency = outcome[0], float(outcome[1])
        self.call_log.append({"call": self.calls, "outcome": str(outcome),
                              "latency_ms": latency})
        if outcome == "ok":
            return {"echo": payload.get("prompt", ""), "status": "ok",
                    "latency_ms": latency}
        raise ProviderError(int(outcome), f"scripted {outcome}")


# --------------------------------------------------------------------------
# Backoff, idempotency, side-effect ledger
# --------------------------------------------------------------------------

def backoff_delay(attempt, base_sec=1.0, cap_sec=30.0, rng=None, jitter=True):
    """Capped exponential backoff: min(cap, base * 2**attempt), full jitter.

    ``attempt`` is 0-based (first retry after attempt 0). Full jitter draws
    U(0, ceiling) -- the roadmap's thundering-herd fix. Pass a seeded
    ``random.Random`` for reproducible demos.
    """
    if attempt < 0:
        raise ValueError("attempt must be >= 0")
    ceiling = min(float(cap_sec), float(base_sec) * (2 ** attempt))
    if not jitter:
        return ceiling
    rng = rng or random
    return rng.uniform(0, ceiling)


class IdempotencyStore:
    """key -> (result, payload_fingerprint). A retry returns the first result."""

    def __init__(self):
        self._store = {}

    def get(self, key):
        return self._store.get(key)

    def put(self, key, result):
        self._store[key] = result
        return result

    def execute_once(self, key, fn):
        """Run ``fn`` at most once per key; repeats return the stored result.

        Returns ``(result, deduped)``. Exceptions from ``fn`` are NOT stored,
        so a failed attempt can still be retried for real.
        """
        if key in self._store:
            return self._store[key], True
        result = fn()
        self._store[key] = result
        return result, False

    def __len__(self):
        return len(self._store)


class SideEffectLedger:
    """Stands in for the charge/payment side effect. Idempotent by key too."""

    def __init__(self):
        self.charges = []          # list of (idempotency_key, amount)
        self._charged_keys = set()

    def charge(self, idempotency_key, amount):
        if idempotency_key in self._charged_keys:
            return {"charged": False, "duplicate_suppressed": True,
                    "key": idempotency_key}
        self._charged_keys.add(idempotency_key)
        self.charges.append((idempotency_key, float(amount)))
        return {"charged": True, "duplicate_suppressed": False,
                "key": idempotency_key}

    @property
    def total_charges(self):
        return len(self.charges)

    @property
    def total_amount(self):
        return round(sum(a for _, a in self.charges), 6)


# --------------------------------------------------------------------------
# Token-bucket rate limiter (injectable clock for tests)
# --------------------------------------------------------------------------

class TokenBucket:
    def __init__(self, capacity, refill_rate_per_sec, clock=time.monotonic):
        if capacity <= 0 or refill_rate_per_sec <= 0:
            raise ValueError("capacity and refill rate must be positive")
        self.capacity = float(capacity)
        self.refill_rate = float(refill_rate_per_sec)
        self._clock = clock
        self._tokens = float(capacity)
        self._last = float(clock())

    def _refill(self):
        now = float(self._clock())
        gained = (now - self._last) * self.refill_rate
        if gained > 0:
            self._tokens = min(self.capacity, self._tokens + gained)
            self._last = now

    def try_acquire(self, n=1):
        self._refill()
        if self._tokens >= n:
            self._tokens -= n
            return True
        return False

    @property
    def available(self):
        self._refill()
        return self._tokens


# --------------------------------------------------------------------------
# Circuit breaker: closed -> open -> half-open -> closed/open
# --------------------------------------------------------------------------

class CircuitBreaker:
    def __init__(self, failure_threshold=3, reset_timeout_sec=30.0,
                 half_open_max_calls=1, clock=time.monotonic):
        if failure_threshold < 1:
            raise ValueError("failure_threshold must be >= 1")
        self.failure_threshold = int(failure_threshold)
        self.reset_timeout_sec = float(reset_timeout_sec)
        self.half_open_max_calls = int(half_open_max_calls)
        self._clock = clock
        self.state = "closed"
        self.consecutive_failures = 0
        self._opened_at = None
        self._half_open_calls = 0

    def allow_request(self):
        if self.state == "closed":
            return True
        if self.state == "open":
            if self._clock() - self._opened_at >= self.reset_timeout_sec:
                self.state = "half_open"
                self._half_open_calls = 0
                return self.allow_request()
            return False
        # half-open: allow a bounded number of probe calls
        if self._half_open_calls < self.half_open_max_calls:
            self._half_open_calls += 1
            return True
        return False

    def record_success(self):
        self.consecutive_failures = 0
        if self.state == "half_open":
            self.state = "closed"
            self._half_open_calls = 0

    def record_failure(self):
        self.consecutive_failures += 1
        if self.state == "half_open" or \
                self.consecutive_failures >= self.failure_threshold:
            self.state = "open"
            self._opened_at = float(self._clock())


# --------------------------------------------------------------------------
# Queue (at-least-once), DLQ, and the worker
# --------------------------------------------------------------------------

@dataclass
class Job:
    payload: dict
    idempotency_key: str
    amount: float = 0.0                 # side-effect amount (the "charge")
    job_id: str = field(default_factory=lambda: uuid.uuid4().hex[:12])
    trace_id: str = field(default_factory=lambda: uuid.uuid4().hex[:12])
    attempts: int = 0
    status: str = "queued"
    last_error: str | None = None
    delays_sec: list = field(default_factory=list)
    latencies_ms: list = field(default_factory=list)


@dataclass
class InMemoryQueue:
    """FIFO with at-least-once ack/nack. ``nack`` requeues; nothing is lost
    silently -- exhausted jobs go to the DLQ via the Worker."""

    items: deque = field(default_factory=deque)
    in_flight: dict = field(default_factory=dict)

    def enqueue(self, job):
        job.status = "queued"
        self.items.append(job)
        return job

    def dequeue(self):
        if not self.items:
            return None
        job = self.items.popleft()
        job.status = "in_flight"
        self.in_flight[job.job_id] = job
        return job

    def ack(self, job):
        self.in_flight.pop(job.job_id, None)
        job.status = "done"

    def nack(self, job, requeue=True):
        self.in_flight.pop(job.job_id, None)
        if requeue:
            job.status = "queued"
            self.items.append(job)
        else:
            job.status = "failed"

    def __len__(self):
        return len(self.items) + len(self.in_flight)


class DeadLetterQueue:
    def __init__(self):
        self.messages = []   # list of {"job": Job, "error": str, "payload": dict}

    def push(self, job, error):
        entry = {"job": job, "error": str(error), "payload": dict(job.payload)}
        job.status = "dlq"
        self.messages.append(entry)
        return entry

    def replay_all(self, queue, reset_attempts=True):
        """Deliberate replay after a fix: requeue every DLQ message."""
        n = len(self.messages)
        for entry in self.messages:
            job = entry["job"]
            if reset_attempts:
                job.attempts = 0
            job.last_error = None
            queue.enqueue(job)
        self.messages.clear()
        return n

    def __len__(self):
        return len(self.messages)


def percentile(values, q):
    if not values:
        return None
    s = sorted(float(v) for v in values)
    idx = max(0, math.ceil(q / 100 * len(s)) - 1)
    return s[idx]


class Worker:
    """Queue -> (rate limit) -> (circuit breaker) -> provider -> side effect.

    The side effect runs inside ``IdempotencyStore.execute_once``, so a
    redelivered job or a retry after an ambiguous failure cannot charge
    twice. Retryable provider errors (429/5xx) back off and requeue until
    ``max_attempts``; then the job goes to the DLQ with payload + error.
    """

    def __init__(self, queue, provider, dlq=None, store=None, ledger=None,
                 breaker=None, limiter=None, max_attempts=3, base_backoff_sec=1.0,
                 backoff_cap_sec=10.0, rng=None, sleep_fn=lambda s: None):
        self.queue = queue
        self.provider = provider
        self.dlq = dlq or DeadLetterQueue()
        self.store = store or IdempotencyStore()
        self.ledger = ledger or SideEffectLedger()
        self.breaker = breaker or CircuitBreaker()
        self.limiter = limiter
        self.max_attempts = int(max_attempts)
        self.base_backoff_sec = float(base_backoff_sec)
        self.backoff_cap_sec = float(backoff_cap_sec)
        self.rng = rng or random.Random(42)
        self.sleep_fn = sleep_fn
        self.stats = {"processed": 0, "succeeded": 0, "retries": 0,
                      "dlq": 0, "duplicates_suppressed": 0,
                      "rate_limited": 0, "circuit_open": 0}
        self.latencies_ms = []

    def _run_side_effect(self, job, provider_result):
        def _charge():
            receipt = self.ledger.charge(job.idempotency_key, job.amount)
            return {"provider": provider_result, "receipt": receipt,
                    "job_id": job.job_id, "trace_id": job.trace_id}
        return self.store.execute_once(job.idempotency_key, _charge)

    def process_next(self):
        job = self.queue.dequeue()
        if job is None:
            return None
        self.stats["processed"] += 1
        job.attempts += 1

        if self.limiter is not None and not self.limiter.try_acquire():
            self.stats["rate_limited"] += 1
            job.last_error = "rate_limited_locally"
            self.queue.nack(job, requeue=True)
            return {"job_id": job.job_id, "outcome": "rate_limited",
                    "attempt": job.attempts}

        # Idempotency shortcut: a redelivery of completed work returns the
        # stored result WITHOUT calling the provider or the side effect again.
        existing = self.store.get(job.idempotency_key)
        if existing is not None:
            self.stats["duplicates_suppressed"] += 1
            self.stats["succeeded"] += 1
            self.queue.ack(job)
            return {"job_id": job.job_id, "outcome": "success", "attempt": job.attempts,
                    "deduped": True, "result": existing}

        if not self.breaker.allow_request():
            self.stats["circuit_open"] += 1
            job.last_error = "circuit_open"
            self.queue.nack(job, requeue=False)
            self.dlq.push(job, "circuit_open: fail-fast, dependency protected")
            self.stats["dlq"] += 1
            return {"job_id": job.job_id, "outcome": "circuit_open",
                    "attempt": job.attempts}

        try:
            result = self.provider.call(job.payload)
        except ProviderError as exc:
            self.breaker.record_failure()
            job.last_error = f"{exc.status}: {exc}"
            if exc.retryable and job.attempts < self.max_attempts:
                delay = backoff_delay(job.attempts - 1, self.base_backoff_sec,
                                      self.backoff_cap_sec, rng=self.rng)
                job.delays_sec.append(round(delay, 6))
                self.sleep_fn(delay)
                self.stats["retries"] += 1
                self.queue.nack(job, requeue=True)
                return {"job_id": job.job_id, "outcome": "retry_scheduled",
                        "attempt": job.attempts, "status": exc.status,
                        "delay_sec": round(delay, 6)}
            self.queue.nack(job, requeue=False)
            self.dlq.push(job, job.last_error)
            self.stats["dlq"] += 1
            return {"job_id": job.job_id, "outcome": "dlq",
                    "attempt": job.attempts, "status": exc.status}

        self.breaker.record_success()
        latency = float(result.get("latency_ms", 0.0))
        job.latencies_ms.append(latency)
        self.latencies_ms.append(latency)
        final, deduped = self._run_side_effect(job, result)
        if deduped:
            self.stats["duplicates_suppressed"] += 1
        self.queue.ack(job)
        self.stats["succeeded"] += 1
        return {"job_id": job.job_id, "outcome": "success",
                "attempt": job.attempts, "deduped": deduped, "result": final}

    def process_all(self, max_steps=1000):
        """Drain the queue (bounded). Returns the list of per-step outcomes."""
        outcomes = []
        for _ in range(max_steps):
            if len(self.queue) == 0:
                break
            before = len(self.queue)
            out = self.process_next()
            if out is not None:
                outcomes.append(out)
            # A rate-limited nack requeues forever; stop if only those remain.
            if out and out["outcome"] == "rate_limited" and len(self.queue) >= before:
                # give the limiter one bounded chance, then stop to avoid a spin
                if sum(1 for o in outcomes[-5:] if o["outcome"] == "rate_limited") >= 5:
                    break
        return outcomes

    def summary(self):
        n = len(self.latencies_ms)
        return {
            **self.stats,
            "dlq_depth": len(self.dlq),
            "charges": self.ledger.total_charges,
            "charged_total": self.ledger.total_amount,
            "p50_latency_ms": percentile(self.latencies_ms, 50),
            "p95_latency_ms": percentile(self.latencies_ms, 95),
            "success_rate": round(self.stats["succeeded"] / max(1, self.stats["processed"]), 4),
        }
