# Week 32 - Final review and next-stage plan: evidence audit, skills matrix, 90-day plan

**Goal:** end the roadmap with an evidence audit and a plan you can actually run - score eight skills honestly (depth/evidence/recency), choose three goals with measurable finish lines, lay out 90 dated weeks, and start the job-search pipeline as a system (roadmap Week 32).

Notebook: `04-final-review.ipynb` (self-contained; stdlib only)

| Step | Section in notebook |
|---|---|
| 1 | Artefact audit vs monthly gates: disk scan counting weekly report artefacts per month on this tree (placeholders honestly reported when absent) + defence-not-demo framing |
| 2 | Skills matrix: 8 skills scored on depth/evidence/recency (demo weights 0.5/0.3/0.2), evidence cap at 2.5 for evidence<=2 (claim without artefact), gap ranking by job impact x headroom -> two lowest/highest-impact gaps |
| 3 | Three goals validated mechanically: linked skill, numeric finish line, monthly artefact, exactly 4 weekly actions each (vague goals rejected in demo) |
| 4 | 90-day plan generator: 3 goals (one per month) -> 12 dated weekly actions with finish checks, weekly reviews and monthly review dates (real date arithmetic) |
| 5 | Capstone from-notes rebuild checklist (data->training->serving->evaluation->security/ops explain-back prompts + W30 postmortem), application-tracker template (dicts -> markdown table), first monthly review date emitted for lab step 5 |
| 6 | Run table; TODOs: your honest matrix/goals/start date, timed rebuild, calendared reviews, first application sent |

**Setup:** pure Python stdlib only (seed 42), read-only scan of this repo's labs, demo matrix/goals/applications labelled synthetic. **Guard notes:** NO applications are sent, NO calendars are written and NO external sites are contacted from this lab - scheduling the review and sending the first application are real-world TODOs on your own accounts. Demo start date (2026-09-07) is a parameter, not a recommendation.

**Done when:**
- [ ] Every artefact audited against the monthly gates (counts from disk; gaps listed, not rounded away)
- [ ] Eight skills scored on depth/evidence/recency; two lowest-with-highest-job-impact gaps identified and defended
- [ ] Three goals chosen with measurable finish lines (numbers), monthly artefacts and weekly actions
- [ ] 90-day weekly plan built with review points (weekly cadence + monthly reviews dated)
- [ ] First monthly review scheduled and one application sent (your action outside this lab; tracker row filed)
- [ ] Capstone core component re-implemented from notes (timed) and the full path explained; simulated-incident postmortem revisited
- [ ] `reports/week-32.md` complete (skills scores/artefacts/applications); fresh-clone/repro check passes (identical `SUMMARY_W32` gaps/dates/counts on re-run)

**Deliverable:** `reports/week-32.md` (template in this folder). Metric: skills score, artefacts completed, applications submitted (baseline: current CV and portfolio).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
