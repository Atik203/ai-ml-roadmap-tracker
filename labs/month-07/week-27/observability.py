"""Week 27 helper: observability + SLOs + drift in pure Python/NumPy.

Real/runnable: structured JSON logging with PII redaction at the boundary,
a correlation-ID trace-span context manager (contextvars, so spans nest and
propagate), simple counters/histograms, an SLO/error-budget calculator
(99% over 30 days = 7.2 h -- asserted in the notebook), KS + PSI drift
functions on NumPy, and an eval-gate decision function for CI.

No OpenTelemetry/Prometheus dependency: those cells in the notebook are
guarded with install notes. The *semantics* here (span tree, redaction,
error budget, drift statistic) are the transferable part.
"""

from __future__ import annotations

import contextvars
import json
import math
import re
import time
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone

import numpy as np

# --------------------------------------------------------------------------
# PII redaction (at the logging boundary, before anything reaches storage)
# --------------------------------------------------------------------------

_REDACTED = "[REDACTED]"
_PATTERNS = [
    # email
    (re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"), _REDACTED),
    # bearer / api-key style tokens
    (re.compile(r"(?i)\bBearer\s+[A-Za-z0-9._\-]{8,}"), "Bearer [REDACTED]"),
    (re.compile(r"(?i)\b(sk-[A-Za-z0-9_\-]{8,}|api[_-]?key\s*[:=]\s*\S+|secret\s*[:=]\s*\S+|password\s*[:=]\s*\S+)"), _REDACTED),
    # credit-card-like: 13-19 digits, optionally grouped in 4s
    (re.compile(r"\b(?:\d{4}[- ]){3}\d{4}\b|\b\d{13,19}\b"), _REDACTED),
    # SSN-like 123-45-6789
    (re.compile(r"\b\d{3}-\d{2}-\d{4}\b"), _REDACTED),
    # phone-like: +1-555-010-1234 / 555-010-1234 (require separators to avoid
    # redacting plain numbers like latencies or token counts)
    (re.compile(r"\b(?:\+\d{1,3}[- ])?\d{3}[- ]\d{3}[- ]\d{4}\b"), _REDACTED),
]
_SECRET_KEYS = {"password", "passwd", "secret", "api_key", "apikey", "token",
                "access_token", "authorization", "credit_card", "ssn"}


def redact_text(text):
    out = str(text)
    for pat, repl in _PATTERNS:
        out = pat.sub(repl, out)
    return out


def redact(obj):
    """Recursively redact PII/secrets in dicts/lists/strings. Returns a copy."""
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            if str(k).lower() in _SECRET_KEYS:
                out[k] = _REDACTED
            else:
                out[k] = redact(v)
        return out
    if isinstance(obj, (list, tuple)):
        return [redact(v) for v in obj]
    if isinstance(obj, str):
        return redact_text(obj)
    return obj


def json_log(level, event, correlation_id=None, **fields):
    """One structured JSON log line (str). PII is redacted before serialising."""
    record = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "level": str(level).upper(),
        "event": str(event),
        "correlation_id": correlation_id or get_correlation_id(),
        **fields,
    }
    return json.dumps(redact(record), sort_keys=True, default=str)


# --------------------------------------------------------------------------
# Correlation IDs + trace spans (contextvars => safe nesting/propagation)
# --------------------------------------------------------------------------

_correlation_id: contextvars.ContextVar[str | None] = contextvars.ContextVar(
    "correlation_id", default=None)


def get_correlation_id():
    return _correlation_id.get()


def new_correlation_id():
    return uuid.uuid4().hex[:16]


class Span:
    def __init__(self, name, correlation_id, parent_span_id=None):
        self.name = name
        self.span_id = uuid.uuid4().hex[:12]
        self.parent_span_id = parent_span_id
        self.correlation_id = correlation_id
        self.start = time.perf_counter()
        self.end = None
        self.attributes = {}
        self.children = []
        self.status = "ok"

    @property
    def duration_ms(self):
        end = self.end if self.end is not None else time.perf_counter()
        return round((end - self.start) * 1000.0, 3)

    def to_dict(self):
        return {"name": self.name, "span_id": self.span_id,
                "parent_span_id": self.parent_span_id,
                "correlation_id": self.correlation_id,
                "duration_ms": self.duration_ms, "status": self.status,
                "attributes": redact(self.attributes),
                "children": [c.to_dict() for c in self.children]}


_current_span: contextvars.ContextVar[Span | None] = contextvars.ContextVar(
    "current_span", default=None)


@contextmanager
def trace_span(name, correlation_id=None, attributes=None, collector=None):
    """Span context manager. Nests under the current span if one exists.

    Usage:
        with trace_span("retrieve") as span:
            span.attributes["top_k"] = 5
    If ``collector`` (a list) is given, the root span is appended on exit;
    nested spans are attached to their parent's ``children``.
    """
    cid = correlation_id or get_correlation_id() or new_correlation_id()
    token_cid = _correlation_id.set(cid)
    parent = _current_span.get()
    span = Span(name, cid, parent.span_id if parent else None)
    if parent is not None:
        parent.children.append(span)
    if attributes:
        span.attributes.update(attributes)
    token_span = _current_span.set(span)
    try:
        yield span
    except Exception:
        span.status = "error"
        raise
    finally:
        span.end = time.perf_counter()
        _current_span.reset(token_span)
        _correlation_id.reset(token_cid)
        if collector is not None and parent is None:
            collector.append(span)
        elif collector is not None and parent is not None and span not in collector:
            pass  # nested spans are reachable from the root via children


def flatten_spans(root):
    out = [root]
    for c in root.children:
        out.extend(flatten_spans(c))
    return out


def trace_coverage(requests_with_trace, total_requests):
    """Fraction of requests that have a complete trace (roadmap W27 metric)."""
    if total_requests <= 0:
        raise ValueError("total_requests must be positive")
    return round(requests_with_trace / total_requests, 4)


# --------------------------------------------------------------------------
# Metrics: counters + histogram (pure python; values kept for exact p95 at
# lab scale -- a production Prometheus histogram would use fixed buckets)
# --------------------------------------------------------------------------

class Counter:
    def __init__(self, name):
        self.name = name
        self._value = 0
        self._labels = {}

    def inc(self, amount=1, **labels):
        self._value += amount
        key = tuple(sorted(labels.items()))
        self._labels[key] = self._labels.get(key, 0) + amount

    @property
    def value(self):
        return self._value

    def snapshot(self):
        return {"name": self.name, "value": self._value,
                "by_label": {str(k): v for k, v in self._labels.items()}}


class Histogram:
    """Records observations; p50/p95/p99 are exact at lab scale."""

    def __init__(self, name, buckets=(5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000)):
        self.name = name
        self.buckets = tuple(buckets)
        self.values_ms = []
        self._counts = [0] * (len(self.buckets) + 1)

    def observe(self, value_ms):
        v = float(value_ms)
        self.values_ms.append(v)
        for i, b in enumerate(self.buckets):
            if v <= b:
                self._counts[i] += 1
                return
        self._counts[-1] += 1

    def percentile(self, q):
        if not self.values_ms:
            return None
        s = sorted(self.values_ms)
        idx = max(0, math.ceil(q / 100 * len(s)) - 1)
        return s[idx]

    def snapshot(self):
        return {"name": self.name, "count": len(self.values_ms),
                "p50_ms": self.percentile(50), "p95_ms": self.percentile(95),
                "p99_ms": self.percentile(99),
                "bucket_counts_le": {str(b): self._counts[i]
                                     for i, b in enumerate(self.buckets)}}


# --------------------------------------------------------------------------
# SLO / error budget (roadmap worked example, asserted in the notebook)
# --------------------------------------------------------------------------

def error_budget(slo, window_days=30):
    """Allowed violation over the window. 99% / 30d -> 7.2 h = 432 min."""
    if not (0 < slo < 1):
        raise ValueError("slo must be in (0, 1)")
    if window_days <= 0:
        raise ValueError("window_days must be positive")
    total_minutes = window_days * 24 * 60
    budget_minutes = (1 - slo) * total_minutes
    return {"slo": slo, "window_days": window_days,
            "total_minutes": total_minutes,
            "budget_minutes": round(budget_minutes, 3),
            "budget_hours": round(budget_minutes / 60, 4),
            "allowed_error_rate": round(1 - slo, 6)}


def burn_rate(consumed_minutes, slo, window_days=30):
    """Fraction of the error budget already burned. >1 means budget exhausted."""
    budget = error_budget(slo, window_days)["budget_minutes"]
    if budget <= 0:
        raise ValueError("error budget is zero")
    return round(float(consumed_minutes) / budget, 4)


def slo_status(good_events, total_events, slo, consumed_minutes, window_days=30):
    if total_events <= 0:
        raise ValueError("total_events must be positive")
    observed = good_events / total_events
    return {"observed_good_rate": round(observed, 6), "slo": slo,
            "meeting_slo_now": observed >= slo,
            "burn_rate": burn_rate(consumed_minutes, slo, window_days),
            **error_budget(slo, window_days)}


# --------------------------------------------------------------------------
# Drift: KS statistic (+ asymptotic p-value) and PSI, real NumPy
# --------------------------------------------------------------------------

def _ecdf(sorted_vals, x):
    return np.searchsorted(sorted_vals, x, side="right") / len(sorted_vals)


def ks_statistic(a, b):
    """Two-sample Kolmogorov-Smirnov D: max |F_a(x) - F_b(x)| over pooled x."""
    a = np.sort(np.asarray(a, dtype=float))
    b = np.sort(np.asarray(b, dtype=float))
    if len(a) == 0 or len(b) == 0:
        raise ValueError("ks_statistic needs non-empty samples")
    pooled = np.unique(np.concatenate([a, b]))
    d = np.max(np.abs(_ecdf(a, pooled) - _ecdf(b, pooled)))
    return float(d)


def ks_pvalue_asymptotic(a, b):
    """Asymptotic two-sample KS p-value (Kolmogorov distribution series).

    Good enough to flag drift at lab scale; production use should prefer
    scipy.stats.ks_2samp (guarded cell in the notebook).
    """
    n1, n2 = len(a), len(b)
    if n1 == 0 or n2 == 0:
        raise ValueError("need non-empty samples")
    d = ks_statistic(a, b)
    en = math.sqrt(n1 * n2 / (n1 + n2))
    lam = (en + 0.12 + 0.11 / en) * d
    # Q(lam) = 2 * sum_{k>=1} (-1)^(k-1) exp(-2 k^2 lam^2)
    total = 0.0
    for k in range(1, 101):
        term = math.exp(-2 * k * k * lam * lam)
        total += ((-1) ** (k - 1)) * term
        if term < 1e-12:
            break
    return float(min(1.0, max(0.0, 2 * total)))


def population_stability_index(expected, actual, n_bins=10, eps=1e-4):
    """PSI on quantile bins of ``expected``. Rule of thumb: <0.1 stable,
    0.1-0.25 moderate shift, >0.25 major shift (a review trigger, not an
    automatic retrain -- roadmap W27)."""
    e = np.asarray(expected, dtype=float)
    a = np.asarray(actual, dtype=float)
    if len(e) == 0 or len(a) == 0:
        raise ValueError("PSI needs non-empty samples")
    edges = np.quantile(e, np.linspace(0, 1, n_bins + 1))
    edges = np.unique(edges)
    if len(edges) < 3:
        # Degenerate (constant-ish) expected: fall back to two bins.
        edges = np.array([e.min(), np.median(e), e.max() + 1e-9])
    edges[0] = -np.inf
    edges[-1] = np.inf
    e_hist, _ = np.histogram(e, bins=edges)
    a_hist, _ = np.histogram(a, bins=edges)
    e_pct = np.clip(e_hist / max(1, e_hist.sum()), eps, None)
    a_pct = np.clip(a_hist / max(1, a_hist.sum()), eps, None)
    e_pct = e_pct / e_pct.sum()
    a_pct = a_pct / a_pct.sum()
    return float(np.sum((a_pct - e_pct) * np.log(a_pct / e_pct)))


def drift_report(expected, actual, n_bins=10, ks_alpha=0.05):
    psi = population_stability_index(expected, actual, n_bins=n_bins)
    d = ks_statistic(expected, actual)
    p = ks_pvalue_asymptotic(expected, actual)
    verdict = "major" if psi > 0.25 else ("moderate" if psi >= 0.1 else "stable")
    return {"psi": round(psi, 4), "ks_d": round(d, 4), "ks_p_asymptotic": round(p, 6),
            "ks_significant_at_alpha": bool(p < ks_alpha), "ks_alpha": ks_alpha,
            "psi_verdict": verdict,
            "action": "trigger review (not automatic retrain)" if verdict != "stable"
                      else "no action"}


# --------------------------------------------------------------------------
# Eval gate for CI (decision function; the CI YAML lives in the notebook)
# --------------------------------------------------------------------------

def eval_gate(baseline_score, candidate_score, max_drop=0.02, min_candidate=None):
    """Pass iff candidate does not regress more than ``max_drop`` vs baseline
    (and clears an absolute floor if given). Returns a CI-friendly dict."""
    drop = float(baseline_score) - float(candidate_score)
    passed = drop <= float(max_drop)
    if min_candidate is not None and candidate_score < min_candidate:
        passed = False
    return {"baseline": float(baseline_score), "candidate": float(candidate_score),
            "drop": round(drop, 6), "max_allowed_drop": float(max_drop),
            "min_candidate": min_candidate, "passed": bool(passed),
            "exit_code": 0 if passed else 1}
