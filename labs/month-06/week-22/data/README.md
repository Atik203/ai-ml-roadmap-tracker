# Week 22 data

- Nothing dataset-sized is committed in this folder. All data is **generated/synthetic in-notebook at runtime** (seed 42) - no download is needed to run or validate the lab, and no real user data, API keys or cloud resources are involved.
- Generator: two model outputs on the same 1,000 examples with correlated correctness (shared per-example component); peeking simulation data is likewise simulated under the null in-notebook - this is not a live A/B experiment and involves no real users. Any exported outputs you produce locally are generated artifacts - treat them as gitignored and re-generate anytime.
- Record in `../reports/week-22.md`: generator/seed, pre-registered primary metric/alpha/slices, discordant-pair counts, and whether the guarded scipy cross-check ran or was skipped.
