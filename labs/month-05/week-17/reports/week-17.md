# Week 17 - Bounded tool loop lab report

## Question & setup
Dataset / split / seed: 20 deterministic tasks (build_demo_tasks), seed 42, max 8 steps
Devices / environment (python version; mock/offline-first - state any real-policy swap):

## Baseline vs changed metric
Metric for this week: task success rate | steps per task | tool-error rate

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: single prompt, no tools | | |
| 2 | Change one variable: bounded tool loop (scripted mock policy) | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: trace sample (tool/args/result-hash); failures by category F1 selection / F2 argument / F3 state / F4 permission (one demo each); loop demo (no-progress stop) + step-limit demo verdicts; policy replaced? (TODO status)

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Three typed tools (search/calculator/read_file) with JSON schemas + typed errors
- [ ] Allowlist + sandbox enforced (denial and escape demos); destructive tools approval-only/unregistered
- [ ] Bounded loop: step limit 8 + no-progress detector + success check all exercised
- [ ] 20 tasks run; success/steps/tool-error rate recorded vs no-tools baseline
- [ ] Every failure classified F1-F4; one failure explained with fix (roadmap)
- [ ] Fresh-clone/repro check passes (mock determinism: identical SUMMARY on re-run)

## Next step
