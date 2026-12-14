# Week 16 contract tests (starter)

`test_contracts.py` - pytest contract tests against a minimal in-file **mock** provider (Week-13 logic re-implemented minimally): schema validity (incl. retry repair), refusal/abstain format, citation format (source+span). Latency contract is `@pytest.mark.xfail(TODO)` until a real provider is wired. No network, no API keys - collects cleanly anywhere pytest exists.

Run: `python -m pytest tests/ --collect-only` then `python -m pytest tests/ -q` (from `labs/month-04/week-16/`).
