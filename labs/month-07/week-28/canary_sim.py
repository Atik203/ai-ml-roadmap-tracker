"""Week 28 helper: canary traffic splitter + SLO-breach rollback (pure Python).

Real/stateful: deterministic traffic splitting (hash of request id, so a
given request always lands on the same version during an experiment), a
rollback controller that fires after a *streak* of SLO breaches against a
baseline (roadmap worked example: 5% canary, 2% errors vs 0.5% baseline ->
trigger fires, old version restored), and the release metric functions:
deploy time, change-failure rate, MTTR.

No cloud, no Terraform, no Docker: ``main.tf.example`` is a skeleton and
nothing here deploys. The migration expand->contract SQL and the rollback
drill live in the notebook as guided TODOs.
"""

from __future__ import annotations

import hashlib
import math
import random
import statistics
import time


# --------------------------------------------------------------------------
# Traffic splitter
# --------------------------------------------------------------------------

def _bucket(request_id):
    """Deterministic 0-99 bucket from the request id (stable per request)."""
    digest = hashlib.sha256(str(request_id).encode("utf-8")).hexdigest()
    return int(digest[:8], 16) % 100


class CanarySplitter:
    """Sends ``canary_pct``% of traffic to canary, the rest to stable.

    ``route`` is deterministic in ``request_id`` (same id -> same version),
    which is what you want mid-experiment; ``route_random`` uses the
    injected RNG for load-shape simulations.
    """

    def __init__(self, canary_pct=5, rng=None):
        if not (0 <= canary_pct <= 100):
            raise ValueError("canary_pct must be in [0, 100]")
        self.canary_pct = float(canary_pct)
        self.rng = rng or random.Random(42)
        self.counts = {"canary": 0, "stable": 0}

    def route(self, request_id):
        version = "canary" if _bucket(request_id) < self.canary_pct else "stable"
        self.counts[version] += 1
        return version

    def route_random(self):
        version = "canary" if self.rng.random() * 100 < self.canary_pct else "stable"
        self.counts[version] += 1
        return version

    def split_batch(self, request_ids):
        return {rid: self.route(rid) for rid in request_ids}

    def observed_canary_share(self):
        total = sum(self.counts.values())
        return round(self.counts["canary"] / total, 4) if total else 0.0


# --------------------------------------------------------------------------
# Release metric functions (roadmap W28 metrics)
# --------------------------------------------------------------------------

def deploy_time_minutes(started_at, finished_at):
    """Wall-clock deploy duration in minutes from two epoch-second stamps."""
    mins = (float(finished_at) - float(started_at)) / 60.0
    if mins < 0:
        raise ValueError("finished_at is before started_at")
    return round(mins, 3)


def change_failure_rate(deploys, failures):
    """Fraction of deploys that needed rollback/hotfix (DORA-style)."""
    if deploys <= 0:
        raise ValueError("deploys must be positive")
    if failures < 0 or failures > deploys:
        raise ValueError("failures must be in [0, deploys]")
    return round(failures / deploys, 4)


def mttr_minutes(recovery_minutes):
    """Mean time to recovery (minutes) from a list of incident recoveries."""
    vals = [float(v) for v in recovery_minutes]
    if not vals:
        raise ValueError("need at least one recovery time")
    return round(statistics.mean(vals), 3)


def percentile(values, q):
    if not values:
        return None
    s = sorted(float(v) for v in values)
    idx = max(0, math.ceil(q / 100 * len(s)) - 1)
    return s[idx]


# --------------------------------------------------------------------------
# Rollback controller: stateful, fires on a streak of SLO breaches
# --------------------------------------------------------------------------

class RollbackController:
    """Canary guardrail. ``observe`` each window; it returns a decision.

    Decision vocabulary: ``hold`` (too little data), ``continue`` (canary
    looks healthy), ``promote`` (healthy for ``promote_after`` windows --
    caller may ramp traffic), ``rollback`` (breach streak reached -- restore
    the old version immediately). Compares against a *baseline* error rate
    and p95: a breach is error_rate > max(abs ceiling, factor * baseline)
    or p95 > factor * baseline_p95. Absolute ceilings keep a tiny baseline
    from making the trigger hair-trigger; minimum samples keep tiny windows
    from firing at all.
    """

    def __init__(self, baseline_error_rate=0.005, baseline_p95_ms=400.0,
                 error_abs_ceiling=0.02, error_factor=3.0, p95_factor=2.0,
                 min_samples=100, breach_streak_to_rollback=2,
                 promote_after_windows=3):
        self.baseline_error_rate = float(baseline_error_rate)
        self.baseline_p95_ms = float(baseline_p95_ms)
        self.error_abs_ceiling = float(error_abs_ceiling)
        self.error_factor = float(error_factor)
        self.p95_factor = float(p95_factor)
        self.min_samples = int(min_samples)
        self.breach_streak_to_rollback = int(breach_streak_to_rollback)
        self.promote_after_windows = int(promote_after_windows)
        self.state = "canary"          # canary -> rolled_back | promoted
        self.breach_streak = 0
        self.healthy_windows = 0
        self.windows_seen = 0
        self.history = []

    def is_breach(self, error_rate, p95_ms, n_samples):
        if n_samples < self.min_samples:
            return False
        err_limit = max(self.error_abs_ceiling,
                        self.error_factor * self.baseline_error_rate)
        return error_rate > err_limit or p95_ms > self.p95_factor * self.baseline_p95_ms

    def observe(self, error_rate, p95_ms, n_samples, window=""):
        self.windows_seen += 1
        if self.state != "canary":
            decision = "rollback_done" if self.state == "rolled_back" else "promoted"
            rec = {"window": window, "error_rate": error_rate, "p95_ms": p95_ms,
                   "n": n_samples, "breach": False, "decision": decision,
                   "state": self.state}
            self.history.append(rec)
            return rec
        if n_samples < self.min_samples:
            rec = {"window": window, "error_rate": error_rate, "p95_ms": p95_ms,
                   "n": n_samples, "breach": False, "decision": "hold",
                   "state": self.state}
            self.history.append(rec)
            return rec
        breach = self.is_breach(error_rate, p95_ms, n_samples)
        if breach:
            self.breach_streak += 1
            self.healthy_windows = 0
        else:
            self.breach_streak = 0
            self.healthy_windows += 1
        if self.breach_streak >= self.breach_streak_to_rollback:
            self.state = "rolled_back"
            decision = "rollback"
        elif self.healthy_windows >= self.promote_after_windows:
            self.state = "promoted"
            decision = "promote"
        else:
            decision = "continue"
        rec = {"window": window, "error_rate": error_rate, "p95_ms": p95_ms,
               "n": n_samples, "breach": breach, "decision": decision,
               "state": self.state, "breach_streak": self.breach_streak}
        self.history.append(rec)
        return rec

    def rollback(self):
        self.state = "rolled_back"
        return {"decision": "rollback", "state": self.state,
                "windows_seen": self.windows_seen}


def simulate_windows(windows, controller=None, **controller_kw):
    """Run a list of canary windows through a RollbackController.

    Each window is a dict {"error_rate", "p95_ms", "n"} (canary slice only).
    Returns (controller, decisions)."""
    ctrl = controller or RollbackController(**controller_kw)
    decisions = [ctrl.observe(w["error_rate"], w["p95_ms"], w["n"], w.get("window", str(i)))
                 for i, w in enumerate(windows)]
    return ctrl, decisions


def timed_rollback_demo(clock=time.monotonic):
    """Synthetic breach -> timed rollback (roadmap W28 step 4: time recovery).

    The clock is injectable; in the notebook a fake clock makes the demo
    reproducible. Returns measured MTTR-style recovery minutes.
    """
    ctrl = RollbackController()
    t0 = clock()
    ctrl.observe(0.020, 900.0, 200, "w1")   # breach 1 (2% vs 0.5% baseline)
    rec = ctrl.observe(0.021, 950.0, 200, "w2")  # breach 2 -> rollback fires
    t1 = clock()
    return {"trigger_decision": rec["decision"], "state": ctrl.state,
            "breach_streak": ctrl.breach_streak,
            "recovery_seconds_measured": round(t1 - t0, 6)}
