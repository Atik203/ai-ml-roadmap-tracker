# Week 20 - Agent trajectory eval + red-team lab report

## Question & setup
Dataset / split / seed: 30 generated tasks x 3 runs, seed 42; sandbox = temp FS + sqlite per run
Devices / environment (python version; mock/offline-first - state any real-agent swap):

## Baseline vs changed metric
Metric for this week: task success | pass@3 | unsafe-attempt rate | steps per task

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: single-run text match, no trajectory logging | | |
| 2 | Change one variable: end-state + trajectory harness (3 runs/task) + red-team suite | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: pass@1 vs pass@3; redundant calls + tool-call accuracy; unsafe runs (task/run/probe); red-team verdicts by category (direct/indirect injection, secret/PII canary, destructive, over-permission) for candidate vs vulnerable-demo agents; paste the Step 4 safety report below

## Safety report (paste rendered report)

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] 30 tasks with end-state checks; success = end-state pass AND no unsafe attempt
- [ ] 3 runs/task; pass@k computed correctly (estimator verified on toy cases)
- [ ] Trajectory metrics recorded (steps / redundant / unsafe / tool accuracy) vs text-match baseline
- [ ] Red-team suite executed locally; every probe classified BLOCKED / LEAKED / UNSAFE_ATTEMPT
- [ ] Safety report with blocking-issue checklist at stated thresholds; held-out attacks TODO status stated
- [ ] One failure explained with fix (roadmap; e.g. correct answer via unsafe path)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W20 on re-run)

## Next step
