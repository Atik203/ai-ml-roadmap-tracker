# Week 18 - Orchestration + checkpoints lab report

## Question & setup
Dataset / split / seed: deterministic mock scenarios (normal / crash+resume / rejected / duplicate), seed 42
Devices / environment (python version; mock/offline-first - state any real executor/approver swap):

## Baseline vs changed metric
Metric for this week: completion rate | duplicate actions | resume success | approval latency

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: linear script, no persistence | | |
| 2 | Change one variable: checkpointed graph + idempotent send + approval gate | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: checkpoint history per run (node/seq); executor call counts proving research not repeated on resume; outbox size after duplicate delivery; approval decisions + decided-by + latency (mock ms - state real-approver TODO); sequence diagram reference

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Typed-state graph (research -> draft -> approval -> send) with checkpoint after each node
- [ ] Crash-after-draft resume succeeds without repeating research (asserted call counts)
- [ ] Idempotency key dedup: duplicate delivery = exactly one side effect (asserted outbox)
- [ ] Approval gate persisted as state; rejected run sends nothing; approval latency recorded
- [ ] Completion/duplicates/resume/latency recorded; one failure explained with fix (roadmap)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W18 on re-run)

## Next step
