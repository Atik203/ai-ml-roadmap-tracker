# Week 22 - Paired-test experiment report

## Question & setup
Dataset / split / seed: two model outputs on the same 1,000 generated examples, correlated outcomes; seed 42
Pre-registered (before looking): primary metric = paired accuracy delta (B-A); alpha = 0.05; slices = easy/medium/hard
Devices / environment (python version; scipy cross-check ran or guarded-skip - state which):

## Baseline vs changed metric
Metric for this week: delta | 95% CI | p-value | effect size

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: single accuracy delta, no interval | delta only: | |
| 2 | Change one variable: paired bootstrap + McNemar + power + slice corrections | delta / CI / p / h: | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: discordant pairs (b / c / both-correct / both-wrong); McNemar statistic + p (erfc approx and exact); required N at 80% power and achieved power at N=1,000; per-slice delta/p with Bonferroni and BH-FDR verdicts (note any flips); peeking simulation rates (any-peek vs fixed-horizon)

## Decision paragraph (paste rendered paragraph + your completed caveat/call)
TODO: ship / do not ship / collect more data, defended from delta + CI + power:

## Peeking + non-significant interpretation (TODO - yours)
Why the any-peek rate inflates; your pre-registered stopping rule; one correct non-significant reading with its power/interval:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Paired bootstrap interval for the accuracy delta (same examples resampled as pairs)
- [ ] McNemar on discordant pairs with statistic + p-value
- [ ] Sample size / achieved power computed for the observed effect
- [ ] Three slices tested; Bonferroni and/or BH-FDR applied with flips noted
- [ ] One-paragraph decision with effect, interval, caveat; correct non-significant interpretation included
- [ ] One failure explained with fix (roadmap; e.g. significant result that vanishes under pairing/correction, peeking)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W22 on re-run)

## Next step
