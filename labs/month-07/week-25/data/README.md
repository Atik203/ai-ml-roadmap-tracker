# Week 25 data

- Nothing dataset-sized is committed in this folder. All load-test traffic is **generated in-notebook at runtime** (fixed prompt, seed 42) against the local `app_stub.py` server on an ephemeral localhost port - no download, no real user data, no API keys or cloud resources.
- Latencies depend on your machine; only counts (n per concurrency level, error/429 counts) and the cost worked example are reproducible. Any load-test output you export locally is a generated artifact - treat it as gitignored and re-generate anytime.
- Record in `../reports/week-25.md`: prompt/token sizes, users-vs-n levels, p50/p95/throughput/error per level, cost method and prices used, saturation point, and whether the guarded vLLM cell ran (expected: skipped).
