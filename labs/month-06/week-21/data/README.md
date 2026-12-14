# Week 21 data

- Nothing dataset-sized is committed in this folder. All data is **generated/synthetic in-notebook at runtime** (seed 42) - no download is needed to run or validate the lab, and no real user data, API keys or cloud resources are involved.
- Generator: 5,000 rows, exactly 250 positives (5%) by latent-score construction, rows in time order; features/labels are dropped after generation and never saved to the repo. Any exported CSV you produce locally is a generated artifact - treat it as gitignored and re-generate anytime.
- Record in `../reports/week-21.md`: generator/seed, split sizes and prevalences, cost matrix assumed, and whether the guarded sklearn cell ran or was skipped.
