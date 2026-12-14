# Week 23 - Error analysis, annotation and robustness

**Goal:** stop hiding failures inside an average: label errors with a taxonomy, measure slices and label quality, and stress-test on shifted data never used for tuning (roadmap Week 23).

Notebook: `03-error-analysis.ipynb`

| Notebook § | Section in notebook |
|---|---|
| 1 | 1,000-example synthetic eval set; 200-row error worksheet with slice metadata schema (source/length/difficulty); starting taxonomy (retrieval/reasoning/label/format/ambiguous/shift) with seeded stand-in labels |
| 2 | Per-slice metric functions; overall vs per-slice accuracy; worst slice (with minimum-n guard) and source x difficulty cross-tab |
| 3 | Cohen's kappa implemented from the confusion matrix (no sklearn) + toy checks; inter-annotator agreement cell with seeded stand-in annotator 2; rubric requirement stated |
| 4 | OOD stress-set generator (covariate shift + concept flip; predictor rule frozen before generation) + performance-drop measurement |
| 5 | Top-3-fixes ranking template over taxonomy counts; run table; TODOs: taxonomy/rubric design, real labelling + adjudication, worst-slice defence, deployment-relevant stress shift |

**Setup:** generated in-notebook only (seed 42); stand-in taxonomy labels are placeholders so the harness runs end-to-end - your labelling pass replaces them; synthetic canary-free data, no real user data, no downloads.

**Done when:**
- [ ] 200 errors labelled with a small taxonomy (with an annotator-usable rubric, not just category names)
- [ ] Overall and per-slice metrics computed; worst slice named with its size
- [ ] Inter-annotator agreement measured with Cohen's kappa, reported with the rubric and instructions
- [ ] Stress set run (held out from all tuning); performance drop recorded
- [ ] Top three fixes ranked by expected impact, each tied to a category/slice
- [ ] `reports/week-23.md` complete (worst-slice/kappa/OOD drop); fresh-clone/repro check passes (identical `SUMMARY_W23`)

**Deliverable:** `reports/week-23.md` (template in this folder). Metric: worst-slice accuracy, kappa, OOD performance drop (baseline: overall accuracy on the random test set).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

Step mapping (notebook § → roadmap lab task): §1 = Lab step 1, §2 = Lab step 2, §3 = Lab step 3, §4 = Lab step 4, §5 = Lab step 5, §6 = record (no lab task).
