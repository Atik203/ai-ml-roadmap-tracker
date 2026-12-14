# Week 24 data

- Nothing dataset-sized is committed in this folder. All data is **generated/synthetic in-notebook at runtime** (seed 42, pure Python standard library) - no download is needed to run or validate the lab, and no real user data, API keys or cloud resources are involved.
- Generator: mock pipeline examples (240 per seed) are simulated at scoring time inside `mock_pipeline_run`; the leakage-audit demo frame is 12 hand-built dict rows with one deliberately planted target-derived column. Any real pipeline data you swap in belongs in your own project, not committed here.
- Record in `../reports/week-24.md`: seeds, budget cap, n per seed, ablation-table version/date, and leakage-audit verdicts for your pipeline.
