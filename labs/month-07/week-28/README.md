# Week 28 - Canary release + rollback: guardrails, migration drill, IaC skeleton

**Goal:** ship as a controlled experiment - build once, scan, stage, canary at 5%, auto-roll-back on SLO breach - and prove rollback (including the migration path) before the model reaches all users (roadmap Week 28).

Notebook: `04-canary-release.ipynb` (+ `canary_sim.py` helper, `main.tf.example` skeleton)

| Step | Section in notebook |
|---|---|
| 1 | One immutable artifact + scan checklist; deterministic canary traffic splitter (5% share measured, sticky per request id) |
| 2 | 5% canary guardrail: healthy windows promote; synthetic breach (2% errors vs 0.5% baseline) fires rollback after a streak; minimum-samples hold |
| 3 | Timed rollback drill (injectable clock) + deploy-time / change-failure-rate / MTTR metric functions |
| 4 | Migration expand -> deploy -> contract SQL (markdown) with rollback-drill TODO; point-of-no-return marked |
| 5 | `main.tf.example` skeleton (one environment, remote-state comments, NO apply) + secret-scanning checklist; guarded Terraform cell (no invocation) |
| 6 | Run table; TODOs: canary thresholds defended, timed rollback drill incl. one failure, your schema's migration plan |

**Setup:** pure Python stdlib only, synthetic windows (seed 42). **Guard notes:** NO Terraform apply, NO Docker build, NO cloud calls in this lab - `main.tf.example` is read-only reference and the notebook's Terraform cell only describes plan/apply. Manual steps are unverified steps: every production action here is a reviewed-PR/CI action on your own infrastructure.

**Done when:**
- [ ] One artifact built once and scanned (image/dependency scan + secret scan checklist completed); same artifact promoted staging -> canary
- [ ] Staging smoke tests recorded; 5% canary released with error-rate/p95 guardrails watching
- [ ] Rollback triggered on a synthetic SLO breach and recovery timed (MTTR components recorded); failed-rollback rehearsal explained
- [ ] Migration written as expand -> deploy -> contract with the rollback path intact; drill rehearsed on staging copy
- [ ] Runbook written (detect/decide/restore/verify); Terraform plan-review habit stated (remote state, one environment, no apply from lab)
- [ ] `reports/week-28.md` complete (deploy time/change-failure/MTTR); fresh-clone/repro check passes (identical `SUMMARY_W28` decisions)

**Deliverable:** `reports/week-28.md` (template in this folder). Metric: deploy time, change-failure rate, MTTR (baseline: manual deploy with no canary).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
