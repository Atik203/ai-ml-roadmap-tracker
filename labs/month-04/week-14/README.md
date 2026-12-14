# Week 14 - Semantic-search baseline

**Goal:** build embeddings/chunking/indexing over a labelled corpus and measure whether the right evidence is actually retrieved (roadmap Week 14).

Notebook: `02-semantic-search.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Synthetic corpus generator: 320 docs w/ metadata + 50 labelled queries (built-in code, seed 42) |
| 2 | Two chunking strategies (fixed-word overlap vs sentence-grouped) with chunk counts (real functions) |
| 3 | Lexical baseline: pure-Python BM25 + TF-IDF cosine labelled as lexical baseline |
| 4 | Dense retrieval GUARDED: sentence-transformers importorskip pattern + TF-IDF-vector fallback (no implicit download) |
| 5 | Recall@5/MRR/latency per retriever x chunker; pgvector SQL in markdown only; 5-failure inspection + chunking-change TODOs |

**Setup:** synthetic corpus generated in-notebook (200-500 docs, labelled queries known by construction); pgvector shown as markdown SQL only (not executed, no DB/cloud in this lab); one pinned embedding model is a TODO opt-in - the guarded cell never downloads implicitly.

**Done when:**
- [ ] Corpus (200-500 docs + metadata) and labelled query set generated; relevance known by construction
- [ ] Two chunking strategies run; chunk counts recorded per strategy
- [ ] BM25 baseline + guarded dense/fallback evaluated over the same chunks
- [ ] Recall@5/MRR/latency recorded per retriever x chunker (k reported with every number)
- [ ] Five failures inspected + labelled; one chunking decision changed and re-measured (Run 2)
- [ ] `reports/week-14.md` complete (Recall@5/MRR/latency); fresh-clone/repro check passes

**Deliverable:** `reports/week-14.md` (template in this folder). Metric: Recall@5, MRR, retrieval latency (baseline: BM25 over the same chunks).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
