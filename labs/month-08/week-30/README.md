# Week 30 - Production case study: evidence packager, test report, blameless postmortem

**Goal:** turn the capstone into one production story you can defend - a case study with a baseline and one measured result, a test report that states what was not tested, and a blameless postmortem with measured impact and honest limits (roadmap Week 30).

Notebook: `02-production-case-study.ipynb` (self-contained; stdlib file/text utilities only)

| Step | Section in notebook |
|---|---|
| 1 | Evidence packager: scans this repo's `labs/month-06`/`month-07` reports, notebooks and helpers (template placeholders when absent) and maps findings onto the roadmap 10-slide outline (problem, constraints, architecture, baseline, results, failure, fix, cost, limitations, next step) |
| 2 | Test-report generator: scope/cases/results/defects/residual-risk/not-tested rendering from dicts, with validated case results and pass-rate counting (demo rows labelled synthetic) |
| 3 | Blameless postmortem renderer: timeline/impact/root-cause/contributing-factors/actions, actions validated for owner+date, person-blaming language guard (demo incident labelled synthetic) |
| 4 | Evidence-completeness scorer over the roadmap's required evidence kinds + narrative outline builder budgeting the 10 slides into the 5-minute and 15-minute versions (budgets sum exactly) |
| 5 | Reviewer-attack checklist: slides with no packager-matched evidence become the attack list ("show me the evidence for...")
| 6 | Run table; TODOs: your case study, test report, postmortem, recorded 5/15-min rehearsals, reviewer session |

**Setup:** pure Python stdlib only, file scan of this repo's labs (read-only), generated/synthetic demo rows (seed 42). **Guard notes:** NO external calls, NO downloads, NO publishing from this lab - the packager only reads local files; a sanitized published version is a TODO on your own channels. Demo incident/test rows are skeletons to replace, never evidence.

**Done when:**
- [ ] Case study written with a baseline and one measured result (10-slide structure; every headline number traces to an evidence path/run id)
- [ ] Test report complete: scope, cases, results, defects, residual risk - including what was not tested
- [ ] Blameless postmortem written for one incident (timeline, impact, root cause, actions with owner + date)
- [ ] Five-minute and fifteen-minute versions rehearsed (both survive a follow-up question; budgets recorded)
- [ ] A reviewer has attacked the weakest claim; fixes/evidence gaps recorded
- [ ] `reports/week-30.md` complete (evidence-completeness score); fresh-clone/repro check passes (identical `SUMMARY_W30` counts/budgets on re-run)

**Deliverable:** `reports/week-30.md` (template in this folder). Metric: evidence completeness, clarity score, follow-up survival (baseline: a feature list with screenshots).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
