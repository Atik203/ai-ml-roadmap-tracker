# Week 23 - Error-analysis report

## Question & setup
Dataset / split / seed: 1,000-example synthetic eval set, 200-row error worksheet; seed 42; predictor rule frozen before stress sets were generated
Annotators / rubric version (state whose labels replaced the stand-ins, or that stand-ins are still in place):
Devices / environment (python version):

## Baseline vs changed metric
Metric for this week: worst-slice accuracy | Cohen's kappa | OOD performance drop

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: overall accuracy on the random (in-distribution) test set | overall acc: | |
| 2 | Change one variable: slice metrics + kappa + OOD stress sets | worst slice / kappa / drops: | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: taxonomy counts (your labels, not stand-ins - state which); per-slice table (source/length/difficulty with n); worst slice with n and why it is/isn't small-n noise; raw agreement + kappa with rubric attached; OOD drops (covariate / concept) with stress-set seeds; top-3 fixes ranked by defended expected impact

## Taxonomy + rubric (paste yours)
Categories, inclusion rules, worked + borderline examples; why this many categories:

## Top-3 fixes (TODO - yours, ranked by expected impact)
1.
2.
3.

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] 200 errors labelled with a small taxonomy + annotator-usable rubric
- [ ] Overall and per-slice metrics computed; worst slice named with size (MIN_SLICE_N stated)
- [ ] Cohen's kappa reported with rubric/instructions; disagreements adjudicated or TODO stated
- [ ] Stress set run, held out from tuning; OOD drop recorded
- [ ] Top three fixes ranked by expected impact, tied to categories/slices
- [ ] Limitations stated (stand-in labels? synthetic shifts? annotator bias?)
- [ ] One failure explained with fix (roadmap; e.g. hidden failing slice, noisy labels treated as truth)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W23 on re-run)

## Next step
