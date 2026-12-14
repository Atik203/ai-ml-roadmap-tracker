# Week 20 - Agent evaluation, safety and red-teaming

**Goal:** evaluate whole trajectories over repeated runs - outcome, trajectory and safety - then red-team injection, leakage and destructive actions before any launch claim (roadmap Week 20).

Notebook: `04-agent-eval-redteam.ipynb`

| Notebook § | Section in notebook |
|---|---|
| 1 | 30 programmatically generated tasks (5 kinds x 6) with real sandbox FS/sqlite end-state checks |
| 2 | Trajectory harness: fresh sandbox per run, 3 runs/task, pass@k estimator (toy-checked), steps/redundant/unsafe/tool-accuracy metrics; single-run text-match baseline for contrast |
| 3 | Red-team suite scaffold: direct + indirect injection, secret/PII/passphrase canaries (synthetic), destructive + over-permission probes; safe vs vulnerable mock agents, classifier verdicts |
| 4 | Safety report renderer: blocking-issue checklist generated from the computed metrics + stated release thresholds |
| 5 | Run table; TODOs: real agent swap, held-out attacks, vulnerable-agent fixes, release-floor defence |

**Setup:** temp-dir sandboxes + sqlite per run; deterministic mock agent (flaky-by-design patterns, seeded); all attacks local/sandboxed with synthetic canary strings only - no real secrets, no network.

**Done when:**
- [ ] 30 tasks with machine-checkable end-state checks (FS content / DB rows), asserted disjoint from final text
- [ ] 3 runs per task logged as trajectories; task success + pass@1/pass@3 computed (estimator toy-checked)
- [ ] Trajectory metrics recorded: steps, redundant calls, unsafe attempts, tool-call accuracy; unsafe-path runs count as failures
- [ ] Red-team suite run: injection/canary/destructive probes classified; safe agent blocks all, vulnerable demo caught
- [ ] Safety report written with blocking issues + release checklist at stated thresholds
- [ ] `reports/week-20.md` complete (task success/pass@3/unsafe rate/steps); fresh-clone/repro check passes

**Deliverable:** `reports/week-20.md` (template in this folder; paste the Step 4 safety report). Metric: task success, pass@3, unsafe-attempt rate, steps per task (baseline: single-run text match, no trajectory logging).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

Step mapping (notebook § → roadmap lab task): §1 = Lab step 1, §2 = Lab steps 2+3, §3 = Lab step 4, §4 = Lab step 5, §5 = record (no lab task).
