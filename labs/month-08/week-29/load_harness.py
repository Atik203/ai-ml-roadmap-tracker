"""Week 29 helper: load ramp + failure injection + drift + cost + registry decision.

Standalone, pure Python (+ NumPy for drift only). Everything here runs
offline against a local stub server on 127.0.0.1 with an ephemeral port -
no cloud, no API keys, no GPU, no downloads.

Real/runnable:
- a threaded stub inference server with failure-injection toggles on the
  stub itself (kill-worker / force-429 / force-500 / added latency, each
  clearable at runtime),
- an open-loop load ramp (default 1 -> 50 rps) measuring achieved
  throughput and p50/p95/p99 latency per level, plus a knee finder,
- KS + PSI drift functions (NumPy) with a retraining-trigger decision,
- a cost-per-1,000 breakdown with cache-hit / model-routing /
  quantization knobs (real arithmetic over stated prices),
- a registry promote / rollback / hold decision stub taking a metrics
  dict and returning decision + reason.

The exercises (running the ramp against *your own* service, choosing the
thresholds, defending promote-vs-retrain-vs-rollback) stay TODOs in the
notebook.
"""

from __future__ import annotations

import json
import math
import random
import statistics
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np


# --------------------------------------------------------------------------
# Percentiles / latency summary (nearest-rank, as in earlier months' labs)
# --------------------------------------------------------------------------

def percentile(values, q):
    if not values:
        raise ValueError("percentile of empty list")
    s = sorted(float(v) for v in values)
    idx = max(0, math.ceil(q / 100 * len(s)) - 1)
    return s[idx]


def latency_stats(latencies_ms):
    vals = [float(v) for v in latencies_ms]
    if not vals:
        return {"n": 0, "p50_ms": None, "p95_ms": None, "p99_ms": None,
                "mean_ms": None}
    return {"n": len(vals), "p50_ms": round(percentile(vals, 50), 3),
            "p95_ms": round(percentile(vals, 95), 3),
            "p99_ms": round(percentile(vals, 99), 3),
            "mean_ms": round(statistics.mean(vals), 3)}


# --------------------------------------------------------------------------
# Local stub server with failure-injection toggles (threaded, stdlib only)
# --------------------------------------------------------------------------

FAILURE_MODES = ("ok", "kill_worker", "force_429", "force_500", "latency")


class StubState:
    """Mutable stub state. Flip ``failure_mode`` (or use the setters) to
    inject failures; every toggle is reversible, which is the point - a
    game day you cannot stop is an outage, not an experiment."""

    def __init__(self, latency_ms=1.0, seed=42):
        self.latency_ms = float(latency_ms)      # base simulated work per request
        self.extra_latency_ms = 0.0              # added by the "latency" toggle
        self.failure_mode = "ok"
        self.failure_rate = 1.0                  # fraction of requests affected
        self.rng = random.Random(seed)
        self._lock = threading.Lock()
        self.counters = {"attempted": 0, "ok": 0, "http_429": 0,
                         "http_500": 0, "http_503_killed": 0, "other": 0}

    # -- toggles ------------------------------------------------------
    def set_failure(self, mode, rate=1.0, extra_latency_ms=0.0):
        if mode not in FAILURE_MODES:
            raise ValueError(f"mode must be one of {FAILURE_MODES}, got {mode!r}")
        if not (0.0 <= float(rate) <= 1.0):
            raise ValueError("rate must be in [0, 1]")
        with self._lock:
            self.failure_mode = mode
            self.failure_rate = float(rate)
            self.extra_latency_ms = float(extra_latency_ms)
        return {"failure_mode": mode, "failure_rate": float(rate),
                "extra_latency_ms": float(extra_latency_ms)}

    def clear_failure(self):
        return self.set_failure("ok")

    def kill_worker(self):
        """Simulate a dead worker: requests fail fast (503) until cleared."""
        return self.set_failure("kill_worker")

    def revive_worker(self):
        return self.clear_failure()

    def _affected(self):
        """True if this request is hit by the active injection (seeded)."""
        with self._lock:
            mode, rate = self.failure_mode, self.failure_rate
            draw = self.rng.random()
        if mode == "ok":
            return False
        if mode == "latency":
            return True  # latency applies to every request while toggled
        return draw < rate

    def note(self, outcome):
        with self._lock:
            self.counters["attempted"] += 1
            self.counters[outcome] = self.counters.get(outcome, 0) + 1


def _estimate_tokens(text):
    return len(str(text).split()) if str(text).strip() else 0


def _make_handler(state: StubState):
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt, *args):  # keep notebook output clean
            pass

        def _send_json(self, code, payload, extra_headers=None):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            for k, v in (extra_headers or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            path = self.path.split("?")[0]
            if path == "/health":
                self._send_json(200, {"status": "ok"})
            elif path == "/ready":
                dead = state.failure_mode == "kill_worker"
                self._send_json(503 if dead else 200,
                                {"status": "not_ready" if dead else "ready"})
            else:
                self._send_json(404, {"error": "not_found", "path": self.path})

        def do_POST(self):
            if self.path.split("?")[0] not in ("/v1/echo", "/echo",
                                                "/v1/chat/completions"):
                self._send_json(404, {"error": "not_found", "path": self.path})
                return
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length else b"{}"
            try:
                req = json.loads(raw.decode("utf-8") or "{}")
            except (ValueError, UnicodeDecodeError):
                self._send_json(400, {"error": "invalid_json"})
                return

            # --- failure injection, checked before any "work" ---------
            if state.failure_mode == "kill_worker" and state._affected():
                state.note("http_503_killed")
                self._send_json(503, {"error": "worker_dead",
                                      "detail": "failure injection: kill_worker on"})
                return
            if state.failure_mode == "force_429" and state._affected():
                state.note("http_429")
                self._send_json(429, {"error": "rate_limited",
                                      "detail": "failure injection: force_429 on"},
                                {"Retry-After": "1"})
                return
            if state.failure_mode == "force_500" and state._affected():
                state.note("http_500")
                self._send_json(500, {"error": "internal_error",
                                      "detail": "failure injection: force_500 on"})
                return

            # --- normal path: simulated work (+ injected latency) -----
            delay_ms = state.latency_ms
            if state.failure_mode == "latency":
                delay_ms += state.extra_latency_ms
            if delay_ms > 0:
                time.sleep(delay_ms / 1000.0)
            prompt = str(req.get("prompt") or req.get("input") or "")
            state.note("ok")
            self._send_json(200, {"echo": prompt,
                                  "input_tokens_est": _estimate_tokens(prompt),
                                  "output_tokens": _estimate_tokens(prompt),
                                  "model": "stub-echo-w29"})

    return Handler


class _StubServer(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128


def make_server(host="127.0.0.1", port=0, latency_ms=1.0, seed=42):
    """Threaded stub on an ephemeral port by default (port=0)."""
    state = StubState(latency_ms=latency_ms, seed=seed)
    server = _StubServer((host, int(port)), _make_handler(state))
    server.stub_state = state  # type: ignore[attr-defined]
    return server


def start_stub(host="127.0.0.1", port=0, latency_ms=1.0, seed=42):
    """Start the stub in a background thread. Returns (server, base_url)."""
    server = make_server(host=host, port=port, latency_ms=latency_ms, seed=seed)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    bound_host, bound_port = server.server_address[:2]
    return server, f"http://{bound_host}:{bound_port}"


def stop_stub(server):
    server.shutdown()
    server.server_close()


# --------------------------------------------------------------------------
# Load ramp: open-loop pacing at a target rps, latency + status recorded
# --------------------------------------------------------------------------

def _one_request(url, payload, timeout_s):
    """One POST; returns (status_or_None, latency_ms, error_name)."""
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url, data=data, headers={"Content-Type": "application/json"}, method="POST")
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=timeout_s) as resp:
            resp.read()
            return resp.status, (time.perf_counter() - t0) * 1000.0, ""
    except urllib.error.HTTPError as exc:
        exc.read()
        return exc.code, (time.perf_counter() - t0) * 1000.0, f"http_{exc.code}"
    except Exception as exc:  # timeouts, connection resets (a dead worker...)
        return None, (time.perf_counter() - t0) * 1000.0, type(exc).__name__


def measure_at_rps(base_url, target_rps, n_requests=None, duration_s=2.0,
                   timeout_s=2.0, max_workers=16, path="/v1/echo", seed=42):
    """Issue ``n_requests`` paced at ``target_rps`` and summarise.

    Open-loop: request *i* is scheduled at ``i / target_rps`` seconds, so
    achieved throughput stays honest even when the server falls behind
    (closed-loop load generators hide exactly the queueing you are trying
    to see). ``n_requests`` defaults to ``target_rps * duration_s``.
    """
    if target_rps <= 0:
        raise ValueError("target_rps must be positive")
    n = int(n_requests) if n_requests else max(5, int(round(target_rps * duration_s)))
    url = base_url.rstrip("/") + path
    payload = {"prompt": "load probe token token token", "max_tokens": 8}
    t_start = time.perf_counter()

    def job(i):
        scheduled = t_start + i / float(target_rps)
        wait = scheduled - time.perf_counter()
        if wait > 0:
            time.sleep(wait)
        return _one_request(url, payload, timeout_s)

    with ThreadPoolExecutor(max_workers=max(1, min(max_workers, n))) as pool:
        results = list(pool.map(job, range(n)))
    wall_s = max(time.perf_counter() - t_start, 1e-9)

    latencies = [lat for _, lat, _ in results]
    ok = sum(1 for s, _, _ in results if s == 200)
    by_status = {}
    for s, _, _ in results:
        key = str(s) if s is not None else "error"
        by_status[key] = by_status.get(key, 0) + 1
    stats = latency_stats(latencies)
    return {"target_rps": float(target_rps), "n_attempted": n, "n_ok": ok,
            "by_status": by_status,
            "error_rate": round(1 - ok / n, 4) if n else 0.0,
            "throughput_ok_rps": round(ok / wall_s, 3),
            "wall_s": round(wall_s, 3), **stats}


def run_load_ramp(base_url, rps_levels=(1, 5, 10, 20, 30, 40, 50), **kw):
    """Ramp load upward; one ``measure_at_rps`` row per level (roadmap W29:
    load rises from 1 to 50 requests per second)."""
    return [measure_at_rps(base_url, rps, **kw) for rps in rps_levels]


def find_knee(ramp, p95_limit_ms=None, p95_factor=3.0, error_rate_limit=0.05):
    """First level where the service bends: p95 past the limit *or* error
    rate past ``error_rate_limit``. The p95 limit defaults to
    ``p95_factor`` x the lowest-level p95 (the knee is relative, not magic).
    Returns the offending row (or None) plus a reason string."""
    if not ramp:
        raise ValueError("find_knee needs a non-empty ramp")
    if p95_limit_ms is None:
        base_p95 = ramp[0].get("p95_ms")
        if base_p95 is None:
            raise ValueError("lowest ramp row has no p95_ms")
        p95_limit_ms = p95_factor * float(base_p95)
    for row in ramp:
        if row.get("p95_ms") is not None and row["p95_ms"] > p95_limit_ms:
            return {"knee_rps": row["target_rps"],
                    "reason": (f"p95 {row['p95_ms']} ms > limit {round(p95_limit_ms, 1)} ms "
                               f"({p95_factor}x baseline p95) at {row['target_rps']} rps"),
                    "p95_limit_ms": round(float(p95_limit_ms), 3), "row": row}
        if row.get("error_rate", 0.0) > error_rate_limit:
            return {"knee_rps": row["target_rps"],
                    "reason": (f"error_rate {row['error_rate']} > {error_rate_limit} "
                               f"at {row['target_rps']} rps"),
                    "p95_limit_ms": round(float(p95_limit_ms), 3), "row": row}
    return {"knee_rps": None,
            "reason": f"no knee up to {ramp[-1]['target_rps']} rps "
                      f"(p95 limit {round(p95_limit_ms, 1)} ms, "
                      f"error limit {error_rate_limit})",
            "p95_limit_ms": round(float(p95_limit_ms), 3), "row": None}


# --------------------------------------------------------------------------
# Drift: KS + PSI (NumPy) and a retraining trigger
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
    return float(np.max(np.abs(_ecdf(a, pooled) - _ecdf(b, pooled))))


def ks_pvalue_asymptotic(a, b):
    """Asymptotic two-sample KS p-value (Kolmogorov series; lab-scale)."""
    n1, n2 = len(a), len(b)
    if n1 == 0 or n2 == 0:
        raise ValueError("need non-empty samples")
    d = ks_statistic(a, b)
    en = math.sqrt(n1 * n2 / (n1 + n2))
    lam = (en + 0.12 + 0.11 / en) * d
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
    automatic retrain)."""
    e = np.asarray(expected, dtype=float)
    a = np.asarray(actual, dtype=float)
    if len(e) == 0 or len(a) == 0:
        raise ValueError("PSI needs non-empty samples")
    edges = np.unique(np.quantile(e, np.linspace(0, 1, n_bins + 1)))
    if len(edges) < 3:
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
    return {"psi": round(psi, 4), "ks_d": round(d, 4),
            "ks_p_asymptotic": round(p, 6),
            "ks_significant_at_alpha": bool(p < ks_alpha), "ks_alpha": ks_alpha,
            "psi_verdict": verdict,
            "action": "trigger review (not automatic retrain)"
                      if verdict != "stable" else "no action"}


def retraining_trigger(report, concept_drop=None, max_concept_drop=0.02):
    """Retrain-vs-review-vs-rollback logic made explicit (roadmap W29):

    - input drift alone (PSI up, concept metric flat) is an *early
      warning*: review, collect labels, do not blindly retrain;
    - input drift *plus* a concept drop (the input->target relationship
      changed, or the model now fails on the new inputs) is the retrain
      trigger;
    - no drift and no concept drop: no action. A threshold so tight it
      alerts daily is a failure mode, not rigor - hence the bands.
    """
    psi = float(report["psi"])
    verdict = report.get("psi_verdict", "stable")
    concept_failed = (concept_drop is not None
                      and float(concept_drop) > float(max_concept_drop))
    if verdict == "major" and concept_failed:
        decision = "retrain"
        reason = (f"major input drift (PSI {psi}) with concept drop "
                  f"{concept_drop} > {max_concept_drop}: retrain and "
                  f"re-evaluate before promoting")
    elif verdict == "major":
        decision = "review"
        reason = (f"major input drift (PSI {psi}) but no measured concept "
                  f"drop: review data pipeline, collect labels, "
                  f"do not retrain blind")
    elif verdict == "moderate":
        decision = "monitor"
        reason = (f"moderate input drift (PSI {psi}): monitor, tighten "
                  f"sampling, re-check next window")
    elif concept_failed:
        decision = "review"
        reason = (f"no input drift but concept drop {concept_drop} > "
                  f"{max_concept_drop}: the relationship changed without "
                  f"the inputs moving - investigate labels/concept drift")
    else:
        decision = "no_action"
        reason = f"stable inputs (PSI {psi}) and no concept drop: no action"
    return {"decision": decision, "reason": reason, "psi": psi,
            "psi_verdict": verdict, "concept_drop": concept_drop}


# --------------------------------------------------------------------------
# Cost per 1,000 requests: cache / routing / quantization knobs (real math)
# --------------------------------------------------------------------------

def cost_per_1k(n_requests=1000, input_tokens=500, output_tokens=300,
                price_in_per_1m=3.0, price_out_per_1m=15.0,
                cache_hit_rate=0.0, cache_hit_cost_fraction=0.125,
                routing_fraction_small=0.0, small_model_cost_fraction=0.25,
                quantization_factor=1.0):
    """Cost per 1,000 requests with three explicit levers.

    Baseline per-request cost comes from per-1M-token prices. Then, in
    order: a cache hit costs ``cache_hit_cost_fraction`` of a full request;
    of the misses, ``routing_fraction_small`` go to a smaller model costing
    ``small_model_cost_fraction`` of the full model; quantization scales
    compute cost by ``quantization_factor`` (e.g. 0.6 = 40% cheaper).
    Each lever's saving is reported separately so you can see which knob
    did the work - and each must be re-checked against quality (see the
    notebook: roadmap worked example, 40% cache hit -> ~35% cheaper,
    quality within one point).
    """
    for name, v in [("cache_hit_rate", cache_hit_rate),
                    ("routing_fraction_small", routing_fraction_small),
                    ("cache_hit_cost_fraction", cache_hit_cost_fraction),
                    ("small_model_cost_fraction", small_model_cost_fraction),
                    ("quantization_factor", quantization_factor)]:
        if not (0.0 <= float(v) <= 1.0):
            raise ValueError(f"{name} must be in [0, 1], got {v}")
    if int(n_requests) <= 0:
        raise ValueError("n_requests must be positive")

    full_per_req = (int(input_tokens) / 1e6 * float(price_in_per_1m)
                    + int(output_tokens) / 1e6 * float(price_out_per_1m))
    baseline_1k = full_per_req * 1000

    hit = float(cache_hit_rate)
    miss = 1.0 - hit
    cache_cost = hit * float(cache_hit_cost_fraction) * full_per_req
    # misses split large/small, then quantization scales compute cost
    routed = miss * float(routing_fraction_small)
    large = miss - routed
    compute_per_req = float(quantization_factor) * full_per_req * (
        large + routed * float(small_model_cost_fraction))
    total_per_req = cache_cost + compute_per_req
    total_1k = total_per_req * 1000

    # savings attributed per lever (sequential: cache, then routing, then quant)
    after_cache = (hit * float(cache_hit_cost_fraction) + miss) * full_per_req * 1000
    after_routing = (hit * float(cache_hit_cost_fraction)
                     + miss * (float(routing_fraction_small)
                               * float(small_model_cost_fraction)
                               + (1 - float(routing_fraction_small)))) * full_per_req * 1000
    saving = baseline_1k - total_1k
    return {"n_requests": int(n_requests),
            "input_tokens": int(input_tokens), "output_tokens": int(output_tokens),
            "full_cost_per_request_usd": round(full_per_req, 8),
            "baseline_per_1k_usd": round(baseline_1k, 4),
            "after_cache_per_1k_usd": round(after_cache, 4),
            "after_routing_per_1k_usd": round(after_routing, 4),
            "final_per_1k_usd": round(total_1k, 4),
            "saving_per_1k_usd": round(saving, 4),
            "saving_fraction": round(saving / baseline_1k, 4) if baseline_1k else 0.0,
            "cache_hit_rate": hit,
            "routing_fraction_small": float(routing_fraction_small),
            "quantization_factor": float(quantization_factor),
            "assumptions": {
                "cache_hit_cost_fraction": float(cache_hit_cost_fraction),
                "small_model_cost_fraction": float(small_model_cost_fraction),
                "price_in_per_1m": float(price_in_per_1m),
                "price_out_per_1m": float(price_out_per_1m)}}


def quality_within_limits(baseline_quality, candidate_quality,
                          max_drop_points=1.0):
    """A cheaper knob is only a win if quality survives it (roadmap W29:
    'Measure quality after each change')."""
    drop = float(baseline_quality) - float(candidate_quality)
    return {"baseline": float(baseline_quality),
            "candidate": float(candidate_quality),
            "drop_points": round(drop, 4), "max_drop_points": float(max_drop_points),
            "within_limits": bool(drop <= float(max_drop_points))}


# --------------------------------------------------------------------------
# Registry promote / rollback / hold decision (metrics dict -> decision)
# --------------------------------------------------------------------------

def registry_decision(metrics, max_eval_drop=0.02, error_factor=3.0,
                      p95_factor=2.0, cost_ceiling_per_1k=None,
                      max_drift_psi=0.25, min_samples=100):
    """Decide promote / rollback / hold for a registry candidate.

    ``metrics`` may carry: version, n_samples, data_hash, approval,
    baseline_eval, candidate_eval, baseline_error_rate, candidate_error_rate,
    baseline_p95_ms, candidate_p95_ms, candidate_cost_per_1k, drift_psi.

    Rules, in order (a promoted model must carry its data hash, metrics
    and approval - roadmap theory 1.4):
    1. missing data hash or approval, or too few samples -> ``hold``
       (insufficient evidence is not a pass);
    2. eval regression beyond ``max_eval_drop``, error rate beyond
       ``error_factor`` x baseline, p95 beyond ``p95_factor`` x baseline,
       or drift PSI beyond ``max_drift_psi`` -> ``rollback`` (keep/restore
       the previous version);
    3. cost above ``cost_ceiling_per_1k`` (when set) -> ``hold`` for a
       cost review (expensive-but-correct is a business call, not hidden);
    4. otherwise -> ``promote``.

    Returns ``{"decision", "reason", "checks", ...}`` - the reason is the
    deliverable; a bare verdict teaches nothing in an interview or an
    incident review.
    """
    checks = {}
    version = metrics.get("version", "candidate")

    def done(decision, reason):
        return {"version": version, "decision": decision, "reason": reason,
                "checks": checks}

    checks["has_data_hash"] = bool(metrics.get("data_hash"))
    checks["has_approval"] = bool(metrics.get("approval"))
    n = metrics.get("n_samples")
    checks["n_samples"] = n
    if not checks["has_data_hash"]:
        return done("hold", "no data_hash on the candidate: a promoted model "
                            "must carry its data hash, metrics and approval")
    if not checks["has_approval"]:
        return done("hold", "no approval recorded: promotion needs a named "
                            "approver, not just a green metric")
    if n is None or int(n) < int(min_samples):
        return done("hold", f"insufficient evidence: n_samples={n} < {min_samples}")

    base_eval = metrics.get("baseline_eval")
    cand_eval = metrics.get("candidate_eval")
    if base_eval is not None and cand_eval is not None:
        drop = float(base_eval) - float(cand_eval)
        checks["eval_drop"] = round(drop, 6)
        if drop > float(max_eval_drop):
            return done("rollback",
                        f"eval regression {drop:.4f} > max drop {max_eval_drop} "
                        f"(baseline {base_eval} -> candidate {cand_eval}): "
                        f"keep/restore the previous version")

    base_err = metrics.get("baseline_error_rate")
    cand_err = metrics.get("candidate_error_rate")
    if base_err is not None and cand_err is not None and float(base_err) > 0:
        ratio = float(cand_err) / float(base_err)
        checks["error_rate_ratio"] = round(ratio, 4)
        if ratio > float(error_factor):
            return done("rollback",
                        f"error rate {cand_err} is {ratio:.2f}x baseline "
                        f"{base_err} (> {error_factor}x): roll back")

    base_p95 = metrics.get("baseline_p95_ms")
    cand_p95 = metrics.get("candidate_p95_ms")
    if base_p95 is not None and cand_p95 is not None and float(base_p95) > 0:
        ratio = float(cand_p95) / float(base_p95)
        checks["p95_ratio"] = round(ratio, 4)
        if ratio > float(p95_factor):
            return done("rollback",
                        f"p95 {cand_p95} ms is {ratio:.2f}x baseline {base_p95} ms "
                        f"(> {p95_factor}x): roll back")

    psi = metrics.get("drift_psi")
    if psi is not None:
        checks["drift_psi"] = float(psi)
        if float(psi) > float(max_drift_psi):
            return done("rollback",
                        f"drift PSI {psi} > {max_drift_psi}: the candidate was "
                        f"evaluated on a distribution that no longer matches "
                        f"production - roll back and re-evaluate")

    cost = metrics.get("candidate_cost_per_1k")
    if cost is not None:
        checks["candidate_cost_per_1k"] = float(cost)
        if cost_ceiling_per_1k is not None and float(cost) > float(cost_ceiling_per_1k):
            return done("hold",
                        f"cost per 1k ${cost} exceeds ceiling "
                        f"${cost_ceiling_per_1k}: correct but over budget - "
                        f"hold for a cost review (cache/route/quantize first)")

    return done("promote",
                "evidence complete (data hash + approval + samples), no eval / "
                "error / p95 / drift breach: promote the candidate")


def synthetic_ramp_fixture(seed=42):
    """Deterministic 1->50 rps fixture shaped like the roadmap worked
    example (p95 knees at 30 rps), for teaching the knee finder without
    hammering anything. Labelled synthetic - never a substitute for
    measuring your own service (TODO in the notebook)."""
    rng = random.Random(seed)
    rows = []
    for rps in (1, 5, 10, 20, 30, 40, 50):
        # gentle until 20, knees at 30, saturates after (throughput plateaus)
        p95 = 120.0 + 4.0 * rps + (900.0 if rps >= 30 else 0.0) \
            + (600.0 if rps >= 40 else 0.0) + rng.uniform(0, 15)
        achieved = min(float(rps), 28.0 + rng.uniform(0, 2)) if rps > 28 else float(rps)
        err = 0.002 if rps < 30 else (0.02 if rps < 40 else 0.09)
        rows.append({"target_rps": float(rps), "n_attempted": 200, "n_ok": 200,
                     "by_status": {"200": 200}, "error_rate": err,
                     "throughput_ok_rps": round(achieved, 3), "wall_s": 2.0,
                     "n": 200, "p50_ms": round(p95 * 0.6, 3),
                     "p95_ms": round(p95, 3), "p99_ms": round(p95 * 1.3, 3),
                     "mean_ms": round(p95 * 0.7, 3)})
    return rows
