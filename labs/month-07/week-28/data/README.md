# Week 28 data

- Nothing dataset-sized is committed in this folder. Canary windows, release-history numbers (deploy times, failures, recoveries) and routing outcomes are **synthetic/generated in-notebook at runtime** (seed 42) through `canary_sim.py` - no download, no cloud account, no Terraform state, no Docker image.
- `main.tf.example` is a skeleton with placeholder values only (one environment, remote-state comments, NO apply); it contains no account IDs, endpoints or secrets. Any state/plan files you produce on your own machine belong outside the repo - treat them as gitignored.
- Record in `../reports/week-28.md`: splitter settings/share, guardrail thresholds, window decisions, timed rollback components, deploy-time/change-failure/MTTR inputs, and the secret-scanning checklist verdicts.
