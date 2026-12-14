# Week 19 data

- Nothing dataset-sized is committed in this folder. All data is **generated/synthetic in-notebook at runtime** (seed 42) - no download is needed to run or validate the lab, and no real user data, API keys or cloud resources are involved.
- The instruction pairs (500-2,000 after dedup, seed 42) are generated in-notebook by `generate_pairs()`; the frozen split and its data hash are computed in the same cell. No dataset file is committed - regenerate anytime and compare hashes.
- Record in `../reports/week-19.md`: generator version/seed, counts (tasks/docs/pairs), data hash where applicable, and any local-only artifacts you produced (treat them as gitignored; re-generate anytime).
