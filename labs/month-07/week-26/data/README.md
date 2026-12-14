# Week 26 data

- Nothing dataset-sized is committed in this folder. All jobs, provider outcomes (scripted 429/500/ok) and latencies are **generated in-notebook at runtime** (seed 42) against the scripted mock provider in `queue_worker.py` - no download, no network, no real charges or API keys.
- Backoff delays are computed/recorded, not slept; the queue, DLQ and ledger are in-memory only. Any export you produce locally is a generated artifact - treat it as gitignored and re-generate anytime.
- Record in `../reports/week-26.md`: provider script, retry policy assumed, success/retry/p95/duplicate counts, DLQ depth before/after replay, and limiter/breaker settings exercised.
