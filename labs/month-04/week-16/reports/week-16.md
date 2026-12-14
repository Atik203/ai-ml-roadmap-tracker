# Week 16 - RAG eval + contract tests lab report

## Question & setup
Dataset / split / seed:
Devices / environment (python version; mock/offline-first - state any real-provider swap):

## Baseline vs changed metric
Metric for this week: Recall@5 | MRR | answer accuracy | token-F1 | faithfulness | p95 latency | cost/1k

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: error report top-3 categories (count/share/example/fix layer); gate verdict vs frozen baseline (per-metric relative drop); contract-test results (schema/refusal/citation pass, latency TODO/xfail); Month-4 slice summary

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Eval harness (retrieval + answer layers) run on the labelled set; stage of faithfulness stated (scorer injected or TODO)
- [ ] Recall@5/MRR/answer accuracy/token-F1/p95/cost recorded; failures split retrieval vs generation
- [ ] Contract tests collected + run against the mock (no network/keys); latency contract TODO/xfail until real provider
- [ ] CI regression gate (>2% relative drop vs frozen baseline) specified + comparator verified; CI wiring TODO status stated
- [ ] Error report: top-3 failure categories with counts/shares/examples/next actions
- [ ] One failure explained with fix (roadmap); fresh-clone/repro check passes

## Next step
- judge_agreement (lab step 2b, n>=30 blind): 
- judge_kappa: 
- judge_gates_ci (yes/no + rule): 
