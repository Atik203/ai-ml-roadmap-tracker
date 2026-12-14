"""Week 31 helper: original mock-interview question bank + scorecard utilities.

Pure Python, offline, no downloads. The bank holds ~30 original study
questions written for this lab across five families (ML fundamentals,
deep learning / transformers, RAG / agents / evaluation, ML system
design, behavioural STAR). The scorecard functions implement the
roadmap's five-dimension rubric aggregation, the timer is a pure-Python
injectable-clock helper (no sleeping), and the log renderers turn plain
dicts into the markdown artefacts the report needs.

Recording mocks, sitting them, and fixing the largest weakness are the
student TODOs - this module only stores questions and does arithmetic.
"""

from __future__ import annotations

import math
import random
import time


# --------------------------------------------------------------------------
# Question bank (original questions written for study; seed-42 sampling)
# --------------------------------------------------------------------------
# Each item: id, topic (family), question, tags, follow_up (the probe an
# interviewer asks next - roadmap: "expect a follow-up that asks for a
# concrete example").

QUESTION_BANK = [
    # --- ML fundamentals -------------------------------------------------
    {"id": "ML-01", "topic": "ml_fundamentals",
     "question": "Explain bias and variance, then give one change that lowers variance without touching bias - and one that does the reverse.",
     "tags": ["bias-variance", "generalization"],
     "follow_up": "Where does your favourite model's error budget mostly sit, and how would you know?"},
    {"id": "ML-02", "topic": "ml_fundamentals",
     "question": "Precision is 0.9 but recall is 0.3. What does that user experience look like, and which knob moves recall without retraining?",
     "tags": ["metrics", "thresholds"],
     "follow_up": "When would you choose the opposite trade-off?"},
    {"id": "ML-03", "topic": "ml_fundamentals",
     "question": "Your validation AUC is 0.99 but production accuracy collapses. List four causes that keep train/validation honest-looking while the model fails live.",
     "tags": ["leakage", "distribution-shift", "debugging"],
     "follow_up": "Which of the four can a random split never catch?"},
    {"id": "ML-04", "topic": "ml_fundamentals",
     "question": "Compare L1 and L2 regularization geometrically and practically: what does each do to a weight vector, and which do you pick for sparse features?",
     "tags": ["regularization", "optimization"],
     "follow_up": "What breaks when the penalty is 100x too strong?"},
    {"id": "ML-05", "topic": "ml_fundamentals",
     "question": "A class-balanced dataset is fine, but production traffic is 99:1. How do you set the decision threshold and what do you report instead of accuracy?",
     "tags": ["imbalanced-data", "evaluation"],
     "follow_up": "How does the threshold choice interact with the product's cost asymmetry?"},
    {"id": "ML-06", "topic": "ml_fundamentals",
     "question": "Explain cross-validation honestly: what does a single split hide, and when is grouped or time-based splitting mandatory?",
     "tags": ["cross-validation", "evaluation"],
     "follow_up": "How many folds before the extra compute stops buying information?"},
    {"id": "ML-07", "topic": "ml_fundamentals",
     "question": "Your model is calibrated on average but badly miscalibrated for one user segment. How do you detect that and what would you fit next?",
     "tags": ["calibration", "evaluation"],
     "follow_up": "Why can a well-ranked (high-AUC) model still be a bad decision-maker?"},
    # --- Deep learning / transformers ------------------------------------
    {"id": "DL-01", "topic": "deep_learning_transformers",
     "question": "Walk through scaled dot-product attention. Why the divide by sqrt(d_k), and what fails without positional information?",
     "tags": ["attention", "transformers"],
     "follow_up": "How do rotary embeddings change the positional story?"},
    {"id": "DL-02", "topic": "deep_learning_transformers",
     "question": "A transformer loss plateaus early while a smaller model keeps improving. Give a debugging order: data, optimization, architecture, capacity.",
     "tags": ["training", "debugging"],
     "follow_up": "Which single diagnostic separates a data problem from an optimizer problem?"},
    {"id": "DL-03", "topic": "deep_learning_transformers",
     "question": "Explain KV cache memory growth in autoregressive decoding and two ways to shrink it, with their quality costs.",
     "tags": ["kv-cache", "inference"],
     "follow_up": "How does continuous batching interact with KV cache pressure?"},
    {"id": "DL-04", "topic": "deep_learning_transformers",
     "question": "When does full fine-tuning beat parameter-efficient tuning (LoRA-style), and how would you prove the gap with a baseline and a budget?",
     "tags": ["fine-tuning", "lora"],
     "follow_up": "What does the adapter rank trade off, concretely?"},
    {"id": "DL-05", "topic": "deep_learning_transformers",
     "question": "Compare decoder-only and encoder-decoder use cases with one concrete task each, including where retrieval fits.",
     "tags": ["architectures", "transformers"],
     "follow_up": "Where would embeddings from each architecture come from?"},
    {"id": "DL-06", "topic": "deep_learning_transformers",
     "question": "Explain gradient vanishing/exploding in one minute, then connect residual connections and normalization to the fix.",
     "tags": ["optimization", "residuals"],
     "follow_up": "What symptom in the loss curve tells you which of the two you have?"},
    # --- RAG / agents / evaluation ----------------------------------------
    {"id": "RA-01", "topic": "rag_agents_eval",
     "question": "Your RAG answers are fluent but wrong. Split retrieval failure from generation failure with two tests you can run this week.",
     "tags": ["rag", "error-analysis"],
     "follow_up": "How do you measure each half separately?"},
    {"id": "RA-02", "topic": "rag_agents_eval",
     "question": "Compare RAG versus fine-tuning for teaching a model new facts. When does each win, and what hybrid do you reach for first?",
     "tags": ["rag", "fine-tuning"],
     "follow_up": "What freshness requirement flips your answer?"},
    {"id": "RA-03", "topic": "rag_agents_eval",
     "question": "Design the eval set for a support assistant: sources of cases, label definition, and the metric that would stop a release.",
     "tags": ["evaluation", "release-gates"],
     "follow_up": "How do you keep the eval set from leaking into prompts?"},
    {"id": "RA-04", "topic": "rag_agents_eval",
     "question": "An agent loops between two tools and burns budget. Name three guardrails you enforce in code, not in the prompt.",
     "tags": ["agents", "guardrails"],
     "follow_up": "Which guardrail also bounds worst-case cost?"},
    {"id": "RA-05", "topic": "rag_agents_eval",
     "question": "Explain grounding/citation checking as an automated test: what is asserted per claim, and what is the failure mode when the checker is an LLM?",
     "tags": ["grounding", "citations", "evaluation"],
     "follow_up": "How do you calibrate the checker itself?"},
    {"id": "RA-06", "topic": "rag_agents_eval",
     "question": "Offline eval improves but users complain more. List three ways the offline number can lie and one online signal you would trust instead.",
     "tags": ["evaluation", "online-metrics"],
     "follow_up": "How do you attribute the gap - data, metric, or product?"},
    # --- ML system design --------------------------------------------------
    {"id": "SD-01", "topic": "system_design",
     "question": "Design a document Q&A assistant for a legal team: users, corpus, ingestion, retrieval, model, metrics, latency/cost/failure layers.",
     "tags": ["rag", "system-design"],
     "follow_up": "What changes if the corpus updates hourly?"},
    {"id": "SD-02", "topic": "system_design",
     "question": "Design fraud scoring for payments at 5,000 tx/s: features, model choice, drift monitoring, and the fallback when the model is down.",
     "tags": ["serving", "drift", "fallback"],
     "follow_up": "Where does the latency budget go, millisecond by millisecond?"},
    {"id": "SD-03", "topic": "system_design",
     "question": "Design a recommendation feed that must retrain daily: data pipeline, feature store, candidate generation, ranking, and the exploration policy.",
     "tags": ["recommendation", "training-pipeline"],
     "follow_up": "How do you avoid feedback-loop collapse?"},
    {"id": "SD-04", "topic": "system_design",
     "question": "Design semantic search over 50M product pages with hourly updates. Estimate index size and query latency before choosing anything.",
     "tags": ["retrieval", "scale-estimation"],
     "follow_up": "Which component saturates first at 10x traffic?"},
    {"id": "SD-05", "topic": "system_design",
     "question": "Design an LLM gateway serving three teams: routing, caching, rate limits, cost attribution, and what happens at provider quota exhaustion.",
     "tags": ["gateway", "cost", "reliability"],
     "follow_up": "How do noisy-neighbour teams not starve each other?"},
    {"id": "SD-06", "topic": "system_design",
     "question": "Design monitoring for a production model: quality, drift, latency, cost SLIs, alert thresholds, and the runbook step for each alert.",
     "tags": ["observability", "slo"],
     "follow_up": "Which alert fires on a silent quality drop with healthy latency?"},
    # --- Behavioural (STAR) ------------------------------------------------
    {"id": "BE-01", "topic": "behavioral_star",
     "question": "Tell me about a time a model you shipped failed in production. STAR it, including what you changed in the system afterwards.",
     "tags": ["failure", "ownership", "star"],
     "follow_up": "What did the incident teach that no review caught?"},
    {"id": "BE-02", "topic": "behavioral_star",
     "question": "Describe a disagreement with a teammate about a design choice. How did you resolve it with evidence rather than seniority?",
     "tags": ["conflict", "influence", "star"],
     "follow_up": "What would you do differently with the same evidence today?"},
    {"id": "BE-03", "topic": "behavioral_star",
     "question": "Tell me about the hardest ambiguity you owned: underspecified requirements, no baseline, and a deadline. What did you decide first?",
     "tags": ["ambiguity", "prioritization", "star"],
     "follow_up": "Which assumption did you write down so others could challenge it?"},
    {"id": "BE-04", "topic": "behavioral_star",
     "question": "Describe a time you influenced someone senior to change a plan. What artefact (experiment, prototype, metric) carried the argument?",
     "tags": ["influence", "communication", "star"],
     "follow_up": "How did you make the trade-off legible without overselling?"},
    {"id": "BE-05", "topic": "behavioral_star",
     "question": "Tell me about feedback you received that was hard to hear and plausibly right. What did you change, measurably?",
     "tags": ["growth", "feedback", "star"],
     "follow_up": "How do you know the change stuck six months later?"},
]

TOPICS = ("ml_fundamentals", "deep_learning_transformers", "rag_agents_eval",
          "system_design", "behavioral_star")


def bank_counts():
    counts = {t: 0 for t in TOPICS}
    for q in QUESTION_BANK:
        counts[q["topic"]] = counts.get(q["topic"], 0) + 1
    return counts


def questions_by_topic(topic):
    if topic not in TOPICS:
        raise ValueError(f"topic must be one of {TOPICS}, got {topic!r}")
    return [dict(q) for q in QUESTION_BANK if q["topic"] == topic]


def questions_by_tag(tag):
    return [dict(q) for q in QUESTION_BANK if tag in q["tags"]]


def sample_questions(n, seed=42, topic=None):
    """Deterministic sample (seed 42 by default) - reproducible mocks."""
    pool = questions_by_topic(topic) if topic else [dict(q) for q in QUESTION_BANK]
    if n <= 0 or n > len(pool):
        raise ValueError(f"n must be in [1, {len(pool)}], got {n}")
    return random.Random(seed).sample(pool, n)


# --------------------------------------------------------------------------
# Scorecard: five-dimension rubric, real aggregation
# --------------------------------------------------------------------------

RUBRIC_DIMENSIONS = ("correctness", "depth", "structure",
                     "communication", "trade_offs")
SCORE_MIN, SCORE_MAX = 1, 5


def validate_scorecard(scores):
    """A round score is a dict over exactly the rubric dimensions, each
    1-5. Raises on missing/extra dimensions or out-of-range values -
    a scorecard you can fudge mid-round is not a measurement."""
    if not isinstance(scores, dict):
        raise TypeError("scores must be a dict dimension -> 1..5")
    missing = [d for d in RUBRIC_DIMENSIONS if d not in scores]
    extra = [d for d in scores if d not in RUBRIC_DIMENSIONS]
    if missing or extra:
        raise ValueError(f"scorecard dimensions mismatch: missing={missing} extra={extra}")
    for d, v in scores.items():
        if not (SCORE_MIN <= float(v) <= SCORE_MAX):
            raise ValueError(f"{d}={v} outside [{SCORE_MIN}, {SCORE_MAX}]")
    return True


def scorecard_summary(scores, weights=None):
    """Aggregate one round: overall (weighted mean), weakest dimension,
    and a plain-language band. Equal weights unless ``weights`` says
    otherwise; weights need not sum to 1 (they are normalised)."""
    validate_scorecard(scores)
    w = {d: 1.0 for d in RUBRIC_DIMENSIONS}
    if weights:
        for d, v in weights.items():
            if d not in w:
                raise ValueError(f"unknown dimension {d!r}")
            if float(v) < 0:
                raise ValueError("weights must be non-negative")
            w[d] = float(v)
    total_w = sum(w.values())
    if total_w <= 0:
        raise ValueError("weights must sum to a positive value")
    overall = sum(float(scores[d]) * w[d] for d in RUBRIC_DIMENSIONS) / total_w
    weakest = min(RUBRIC_DIMENSIONS, key=lambda d: (float(scores[d]), d))
    if overall >= 4.0:
        band = "strong"
    elif overall >= 3.0:
        band = "borderline-ready"
    else:
        band = "not-yet"
    return {"scores": {d: float(scores[d]) for d in RUBRIC_DIMENSIONS},
            "weights": {d: round(w[d] / total_w, 4) for d in RUBRIC_DIMENSIONS},
            "overall": round(overall, 3), "weakest_dimension": weakest,
            "weakest_score": float(scores[weakest]), "band": band}


def aggregate_rounds(rounds):
    """Aggregate several rounds (each a scores dict, optionally wrapped as
    {"scores": {...}, ...}). Returns per-dimension means, the overall
    trend (last minus first), and rounds-to-band summary."""
    if not rounds:
        raise ValueError("need at least one round")
    score_dicts = []
    for r in rounds:
        s = r["scores"] if isinstance(r, dict) and "scores" in r else r
        validate_scorecard(s)
        score_dicts.append({d: float(s[d]) for d in RUBRIC_DIMENSIONS})
    per_dim = {d: round(sum(s[d] for s in score_dicts) / len(score_dicts), 3)
               for d in RUBRIC_DIMENSIONS}
    overalls = [sum(s.values()) / len(RUBRIC_DIMENSIONS) for s in score_dicts]
    return {"n_rounds": len(score_dicts), "per_dimension_mean": per_dim,
            "overall_first": round(overalls[0], 3),
            "overall_last": round(overalls[-1], 3),
            "overall_trend": round(overalls[-1] - overalls[0], 3),
            "overall_mean": round(sum(overalls) / len(overalls), 3)}


def prioritized_gaps(rounds, top_n=3):
    """The fix list (roadmap W31 lab step 5): dimensions ranked by mean
    score ascending - fix the single largest weakness first, not the
    loudest one. Returns the lowest ``top_n`` dimensions with evidence
    (per-round scores) so the gap claim is traceable."""
    agg = aggregate_rounds(rounds)
    ranked = sorted(agg["per_dimension_mean"].items(), key=lambda kv: (kv[1], kv[0]))
    score_dicts = [(r["scores"] if isinstance(r, dict) and "scores" in r else r)
                   for r in rounds]
    return [{"rank": i + 1, "dimension": d, "mean_score": m,
             "per_round": [float(s[d]) for s in score_dicts]}
            for i, (d, m) in enumerate(ranked[:int(top_n)])]


# --------------------------------------------------------------------------
# Timer (pure python, injectable clock - no sleeping, fully testable)
# --------------------------------------------------------------------------

class InterviewTimer:
    """Segment timer for mocks: start/pause/resume/elapsed/remaining.

    The clock is injectable (default ``time.monotonic``); tests and the
    notebook pass a fake clock so demos are instant and reproducible."""

    def __init__(self, limit_seconds=45 * 60, clock=time.monotonic):
        if float(limit_seconds) <= 0:
            raise ValueError("limit_seconds must be positive")
        self.limit_seconds = float(limit_seconds)
        self._clock = clock
        self._running = False
        self._started_at = None
        self._accumulated = 0.0
        self._segments = []

    def start(self):
        if self._running:
            raise RuntimeError("timer already running")
        self._started_at = self._clock()
        self._running = True
        return self

    def pause(self):
        if not self._running:
            raise RuntimeError("timer is not running")
        now = self._clock()
        seg = now - self._started_at
        self._accumulated += seg
        self._segments.append(round(seg, 3))
        self._started_at = None
        self._running = False
        return self

    def resume(self):
        if self._running:
            raise RuntimeError("timer already running")
        self._started_at = self._clock()
        self._running = True
        return self

    def elapsed_seconds(self):
        total = self._accumulated
        if self._running and self._started_at is not None:
            total += self._clock() - self._started_at
        return round(total, 3)

    def remaining_seconds(self):
        return round(self.limit_seconds - self.elapsed_seconds(), 3)

    def is_over_time(self):
        return self.elapsed_seconds() > self.limit_seconds

    def status(self):
        elapsed = self.elapsed_seconds()
        frac = elapsed / self.limit_seconds
        if elapsed > self.limit_seconds:
            verdict = "over time"
        elif frac >= 0.85:
            verdict = "wrap up now"
        elif frac >= 0.5:
            verdict = "second half - mind the trade-offs"
        else:
            verdict = "on track"
        return {"elapsed_s": elapsed, "limit_s": self.limit_seconds,
                "remaining_s": round(self.limit_seconds - elapsed, 3),
                "fraction_used": round(frac, 4), "running": self._running,
                "segments_s": list(self._segments), "verdict": verdict}


def format_mmss(seconds):
    s = int(math.floor(float(seconds)))
    return f"{s // 60:02d}:{s % 60:02d}"


# --------------------------------------------------------------------------
# Mock-session log + scorecard table (dicts -> markdown)
# --------------------------------------------------------------------------

def render_session_log(session):
    """One session dict -> markdown log block for the report.

    session keys: date, round_type, question_id (or question), scores,
    recording_ref, strongest_moment, fix_next, notes. Scores are
    validated and summarised - the log carries the arithmetic with it."""
    summary = scorecard_summary(session["scores"])
    q_ref = session.get("question_id") or session.get("question") or "TODO"
    lines = [
        f"### {session.get('date', 'TODO date')} - {session.get('round_type', 'TODO round')} ({q_ref})",
        "",
        f"- Recording: {session.get('recording_ref', 'TODO (your recording)')}",
        f"- Overall: {summary['overall']}/5 ({summary['band']}); "
        f"weakest: {summary['weakest_dimension']} ({summary['weakest_score']}/5)",
        "- Scores: " + ", ".join(f"{d} {summary['scores'][d]:g}"
                                  for d in RUBRIC_DIMENSIONS),
        f"- Strongest moment: {session.get('strongest_moment', 'TODO')}",
        f"- Fix next: {session.get('fix_next', 'TODO - the single largest weakness')}",
        f"- Notes: {session.get('notes', 'TODO')}",
        "",
    ]
    return "\n".join(lines)


def render_session_logs(sessions):
    return "\n".join(render_session_log(s) for s in sessions)


def render_scorecard_table(rounds):
    """rounds: list of session dicts (with scores) -> markdown table with
    one row per round plus the aggregated trend line."""
    if not rounds:
        raise ValueError("need at least one round")
    agg = aggregate_rounds(rounds)
    header = ("| Round | " + " | ".join(RUBRIC_DIMENSIONS) + " | Overall | Band |")
    sep = "|---|---|---|---|---|---|---|"
    rows = [header, sep]
    for i, r in enumerate(rounds, 1):
        s = r["scores"] if isinstance(r, dict) and "scores" in r else r
        summ = scorecard_summary(s)
        label = r.get("round_type", f"round-{i}") if isinstance(r, dict) else f"round-{i}"
        cells = " | ".join(f"{summ['scores'][d]:g}" for d in RUBRIC_DIMENSIONS)
        rows.append(f"| {label} | {cells} | {summ['overall']} | {summ['band']} |")
    rows.append("")
    rows.append(f"Trend (first -> last overall): {agg['overall_first']} -> "
                f"{agg['overall_last']} ({agg['overall_trend']:+}) over "
                f"{agg['n_rounds']} round(s).")
    return "\n".join(rows)
