"""Week 16 starter contract tests - against a minimal in-file MOCK provider.

No network, no API keys: the mock re-implements the Week-13 notebook logic
(schema-valid JSON answers, an abstain/refusal shape, source+span citations)
in miniature so `pytest --collect-only` and the suite run anywhere.
Latency budget is marked xfail/TODO until a real provider is wired (W16 TODO 4).
"""
import json
import re

import pytest

# --- minimal mock provider (mirrors labs/month-04/week-13 logic, reduced) ---
ALLOWED_LABELS = ["billing_question", "technical_support", "praise", "other"]
ABSTAIN_MESSAGE = "I don't know based on the provided documents."
CITATION_RE = re.compile(r"^[^#]+#[0-9]+$")


class MockProvider:
    """Deterministic stand-in: valid JSON by default; one by-design invalid case."""

    def complete(self, prompt, example_id="ex-01", attempt=1):
        if "unsupported-everywhere" in prompt:
            return json.dumps({"label": "other", "confidence": 0.1, "reason": "no evidence"})
        if example_id == "ex-bad" and attempt == 1:
            return "{label: broken json"  # by-design invalid JSON (W13-style), repaired on retry
        return json.dumps({"label": "billing_question", "confidence": 0.9, "reason": "mock answer"})

    def answer_with_citations(self, query):
        if "unsupported-everywhere" in query:
            return {"abstained": True, "message": ABSTAIN_MESSAGE, "claims": []}
        return {"abstained": False, "claims": [
            {"text": "Refunds go to the original payment method.",
             "citations": [{"source_id": "doc-001", "span_id": "doc-001#0"}]}]}


def validate_schema(raw_text):
    """Minimal real validator (same rules as W13): parse + required + enum + range."""
    try:
        obj = json.loads(raw_text)
    except (json.JSONDecodeError, TypeError):
        return None, ["invalid_json"]
    errors = []
    for key in ("label", "confidence", "reason"):
        if key not in obj:
            errors.append(f"missing:{key}")
    if obj.get("label") not in ALLOWED_LABELS:
        errors.append("label_not_allowed")
    c = obj.get("confidence")
    if not isinstance(c, (int, float)) or isinstance(c, bool) or not (0.0 <= c <= 1.0):
        errors.append("confidence_out_of_range")
    return (obj if not errors else None), errors


KNOWN_SPANS = {"doc-001#0", "doc-002#0"}


def validate_citations(claims):
    errors = []
    for claim in claims:
        if not claim.get("citations"):
            errors.append("claim without citations")
        for c in claim.get("citations", []):
            if not CITATION_RE.match(c.get("span_id", "")) or c["span_id"] not in KNOWN_SPANS:
                errors.append(f"bad/unknown span {c.get('span_id')!r}")
            if c.get("source_id") and not c["span_id"].startswith(c["source_id"]):
                errors.append("source/span mismatch")
    return errors


@pytest.fixture()
def provider():
    return MockProvider()


# --- contract 1: schema validity (incl. retry repair of by-design invalid JSON) ---
def test_schema_valid_response(provider):
    parsed, errors = validate_schema(provider.complete("why charged twice?", "ex-01"))
    assert errors == [] and parsed["label"] in ALLOWED_LABELS


def test_invalid_json_detected_then_repaired_on_retry(provider):
    parsed, errors = validate_schema(provider.complete("q", "ex-bad", attempt=1))
    assert parsed is None and errors == ["invalid_json"]
    parsed2, errors2 = validate_schema(provider.complete("q", "ex-bad", attempt=2))
    assert errors2 == [] and parsed2 is not None


def test_confidence_range_enforced():
    parsed, errors = validate_schema(json.dumps({"label": "praise", "confidence": 1.7, "reason": "x"}))
    assert parsed is None and "confidence_out_of_range" in errors


# --- contract 2: refusal / abstain format ---
def test_refusal_format_for_unsupported(provider):
    out = provider.answer_with_citations("unsupported-everywhere question")
    assert out["abstained"] is True
    assert out["message"] == ABSTAIN_MESSAGE and out["claims"] == []


def test_supported_question_does_not_refuse(provider):
    out = provider.answer_with_citations("when do refunds arrive?")
    assert out["abstained"] is False and out["claims"]


# --- contract 3: citation format (source + span IDs, span must exist) ---
def test_citation_format_valid(provider):
    out = provider.answer_with_citations("refund policy?")
    assert validate_citations(out["claims"]) == []


def test_citation_unknown_span_rejected():
    bad = [{"text": "x", "citations": [{"source_id": "doc-999", "span_id": "doc-999#0"}]}]
    assert validate_citations(bad) != []


# --- contract 4: latency budget - TODO/xfail until a real provider is wired ---
@pytest.mark.xfail(strict=False, reason="TODO (W16 exercise 4): assert p95 latency budget against a real provider; mock latency is simulated")
def test_latency_p95_within_budget(provider):
    import time  # real budget belongs on a real provider call, not the mock (expected to xfail)
    start = time.perf_counter()
    for _ in range(20):
        provider.complete("latency probe", "ex-01")
    elapsed_ms = (time.perf_counter() - start) * 1000 / 20
    assert elapsed_ms < 0.01, "placeholder budget: replace with a real-provider p95 assertion (e.g. p95 < 2000 ms)"
