# Week 27 data

- Nothing dataset-sized is committed in this folder. All requests, latencies, drift samples and log lines are **generated/synthetic in-notebook at runtime** (seed 42, NumPy) - no download and no real user data. The PII strings in Step 2 (emails, card-like numbers, tokens) are synthetic canaries planted to prove redaction; never replace them with real personal data.
- Generated spans/logs/metrics are printed, not persisted; any local export is a generated artifact - treat it as gitignored and re-generate anytime.
- Record in `../reports/week-27.md`: generator/seed, trace-coverage counts, error counts, SLO targets/budgets/burn, drift reference-vs-current statistics, eval baseline/candidate scores and gate outcome, and whether the guarded OTel/scipy cells ran or were skipped.
