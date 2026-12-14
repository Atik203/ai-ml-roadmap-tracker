# Week 15 - Retrieval + citation pipeline

**Goal:** combine lexical and dense evidence, rerank, force citations and abstain when context does not support an answer (roadmap Week 15).

Notebook: `03-rag-citations.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Hybrid retrieval: BM25 + TF-IDF slot fused with Reciprocal Rank Fusion (real runnable function, toy-checked) |
| 2 | Reranker GUARDED optional cell (cross-encoder only if available/opted-in, else skip-with-message) |
| 3 | Citation format validator (real: source+span IDs, span must exist) |
| 4 | Mock grounded answerer + abstain path; support-threshold tuning TODO with scaffold; claim-split real, faithfulness stub TODO |
| 5 | Tenant-filter sentinel assert scaffold (tenant-a/b + cross-tenant sentinel doc must never appear in results/context) |

**Setup:** synthetic 2-tenant corpus generated in-notebook (+ sentinel doc); dense/BM25 retrievers + optional cross-encoder are local-only opt-ins (guarded cell never downloads implicitly); NLI faithfulness is a TODO stub - generation is mocked from retrieved spans only.

**Done when:**
- [ ] Hybrid RRF compared with each retriever alone (same corpus/queries)
- [ ] Reranker judged: measured with pinned model OR explicitly skipped with reason recorded
- [ ] Citation format enforced (source+span IDs) via the real validator; citation precision recorded
- [ ] Abstain path fires below a recorded support threshold (threshold value + how chosen)
- [ ] Faithfulness exercised on 50 answers (stub completed) or explicitly TODO-stated with inspection plan; five failures inspected
- [ ] Tenant sentinel assert passes (sentinel absent from tenant-a results+context; tenant-b can see it)
- [ ] `reports/week-15.md` complete (correctness/faithfulness/citation-precision/p95); fresh-clone/repro check passes

**Deliverable:** `reports/week-15.md` (template in this folder). Metric: answer correctness, faithfulness, citation precision, p95 latency (baseline: dense-only, no citations).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
