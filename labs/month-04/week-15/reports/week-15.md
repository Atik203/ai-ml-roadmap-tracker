# Week 15 - Retrieval + citation pipeline lab report

## Question & setup
Dataset / split / seed:
Devices / environment (python version; mock/offline-first - state any real-provider swap):

## Baseline vs changed metric
Metric for this week: answer correctness | faithfulness | citation precision | p95 latency

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: per-retriever table (dense-only baseline / BM25 / hybrid RRF [+ reranker TODO]); RRF k/weights; abstain threshold value + false-abstain vs unsupported-answer counts; retrieved IDs + citation spans logged; sentinel assert result

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Hybrid RRF vs each retriever alone recorded (Run 1 baseline = dense-only, no citations)
- [ ] Reranker decision recorded (measured delta, or skipped-with-reason; model id pinned if used)
- [ ] Citation format enforced: validator run, citation precision recorded (format vs support distinction stated)
- [ ] Abstain path exercised; support threshold recorded with tuning evidence (TODO exercise status stated honestly)
- [ ] Faithfulness on 50 answers (checker implemented or stub-status + 5 inspected failures recorded)
- [ ] Tenant sentinel assert passes: cross-tenant sentinel never in results/context/citations (tenant-a) and visible to its owner (tenant-b)
- [ ] One failure explained with fix (roadmap); fresh-clone/repro check passes

## Next step
