# Week 16 data

- Nothing dataset-sized is committed in this folder. All data is **generated/synthetic in-notebook at runtime** (seed 42) - no download is needed to run or validate the lab, and no real user data, API keys or cloud resources are involved.
- The toy eval set (20 questions) is built in-notebook in `../04-rag-eval-contract.ipynb`; freeze your real 50-100-question labelled set + baseline report locally and version the schema/hash, never any secrets. `tests/` needs no data files (in-file mock).
- Record in `../reports/week-16.md`: generator version/seed, counts (docs/chunks/queries/examples), and any local-only artifacts you produced (treat them as gitignored; re-generate anytime).

