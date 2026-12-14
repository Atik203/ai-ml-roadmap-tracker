# Week 23 data

- Nothing dataset-sized is committed in this folder. All data is **generated/synthetic in-notebook at runtime** (seed 42) - no download is needed to run or validate the lab, and no real user data, API keys or cloud resources are involved.
- Generator: 1,000-example eval set plus 200-row error worksheet; taxonomy labels in the notebook are **seeded stand-ins** until you replace them with your labelling pass (working copies you export locally are generated artifacts - treat them as gitignored, and never replace synthetic items with real user data here). OOD stress sets are generated in-notebook after the predictor is frozen; do not tune on them.
- Record in `../reports/week-23.md`: generator/seed, worksheet size, taxonomy/rubric version, annotator identities (roles, not personal data), kappa, and stress-set seeds/shifts.
