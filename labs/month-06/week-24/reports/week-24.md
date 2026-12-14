# Week 24 - Reproducibility + ablation lab report

## Question & setup
Dataset / split / seed: mock pipeline stand-ins in-notebook (state any swap to your real Week 14-16/20 pipeline); seeds 42-45; fixed budget cap and n per seed stated below
Devices / environment (python version; pure-python standard library only for the mock):
Ablation table declared BEFORE running (paste it, with any dated amendments):

## Baseline vs changed metric
Metric for this week: mean±std primary metric | delta vs full + CI | cost

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: full system (all components), seed 42 | acc: | |
| 2 | Change one variable per row: remove one component, fixed budget, seeds 42-45 | mean±std / deltas: | |
| 3 | Repeat with fixed seeds | | |

## Results table (paste formatted table: config / mean±std / scores by seed / delta [95% CI] / cost / scope)

## Leakage audit (paste verdicts - your pipeline, not only the demo frame)
- Preprocessing fit on train only:
- Time order (train strictly before test):
- Duplicates / ID overlap (and near-duplicates if checked):
- Target-derived / post-outcome features:

## Negative result (TODO - yours)
Smallest ablation delta, the hypothesis it rules out, and its scope boundary (budget/dataset/seeds):

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Ablation table defined before running; one component removed per row; budget fixed
- [ ] Each configuration over 3-5 seeds; mean and std reported (no single-seed claim)
- [ ] Leakage audit executed (preprocessing / time / duplicates / target-derived) with verdicts pasted
- [ ] One negative result reported with what it rules out
- [ ] Results table with deltas, intervals and scope
- [ ] One failure explained with fix (roadmap; e.g. confounded ablation, single lucky seed, leakage-inflated score)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W24 on re-run); configs/seeds/env recorded so the claim can be rerun

## Next step
