# Week 15 data

- Nothing dataset-sized is committed in this folder. All data is **generated/synthetic in-notebook at runtime** (seed 42) - no download is needed to run or validate the lab, and no real user data, API keys or cloud resources are involved.
- The 2-tenant corpus (80 docs + 1 sentinel) is generated in-notebook by `build_corpus15` (seed 42); the sentinel marker is a synthetic canary string, not a secret - keep the pattern, never embed real credentials/data.
- Record in `../reports/week-15.md`: generator version/seed, counts (docs/chunks/queries/examples), and any local-only artifacts you produced (treat them as gitignored; re-generate anytime).

