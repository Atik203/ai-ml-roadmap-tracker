# Week 22 - Statistical testing and experiment design

**Goal:** defend a claimed improvement with a paired test, an interval, power and effect size - pre-registered, corrected for multiple comparisons, and not peeked into significance (roadmap Week 22).

Notebook: `02-paired-tests-ab.ipynb`

| Notebook § | Section in notebook |
|---|---|
| 1 | Two model outputs on the same 1,000 examples with correlated correctness (shared per-example component, seeded) |
| 2 | Paired bootstrap 95% CI for the accuracy delta (B-A) + Cohen's h effect size |
| 3 | McNemar from discordant pairs: continuity-corrected statistic, `math.erfc` normal-approx p and exact binomial p (no scipy needed); guarded scipy cross-check cell |
| 4 | Power / sample-size calculator (normal approximation, paired): required N at 80%/90% power, achieved power at N=1,000 |
| 5 | Three pre-declared slices (easy/medium/hard): per-slice McNemar + Bonferroni and BH-FDR corrections (both toy-checked) |
| 6 | A/B peeking simulation under the null (any-peek vs fixed-horizon false-positive rate); TODO interpretation |
| 7 | One-paragraph decision renderer (delta + CI + p + effect); run table; TODOs: peeking interpretation, decision call, non-significant reading, correction choice |

**Setup:** generated in-notebook only (seed 42); alpha = 0.05, primary metric and slices pre-declared in the setup cell before any test; simulated A/B peeking data only - no live experiment, no real users.

**Done when:**
- [ ] Paired bootstrap interval for the accuracy difference computed (baseline single delta shown for contrast)
- [ ] McNemar run on the discordant pairs, with statistic and p-value
- [ ] Sample size for the observed effect calculated; achieved power stated
- [ ] Three slices tested and a multiple-comparison correction applied (verdict flips noted)
- [ ] One-paragraph decision written with effect, interval and caveat - including a correct non-significant interpretation where applicable
- [ ] `reports/week-22.md` complete (delta/CI/p/effect size); fresh-clone/repro check passes (identical `SUMMARY_W22`)

**Deliverable:** `reports/week-22.md` (template in this folder; paste the Step 6 decision paragraph). Metric: delta, 95% interval, p-value, standardised effect size (baseline: single accuracy delta with no interval).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

Step mapping (notebook § → roadmap lab task): §1 = data gen (no lab task), §2 = Lab step 1, §3 = Lab step 2, §4 = Lab step 3, §5 = Lab step 4, §6 = peeking (in Lab step 5), §7 = Lab step 5.
