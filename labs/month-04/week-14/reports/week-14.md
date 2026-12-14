# Week 14 - Semantic-search baseline lab report

## Question & setup
Dataset / split / seed:
Devices / environment (python version; mock/offline-first - state any real-provider swap):

## Baseline vs changed metric
Metric for this week: Recall@5 | MRR | retrieval latency (ms/query)

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: per retriever x chunker table (BM25 / dense-fallback-tfidf [+ real dense TODO] x fixed/sentence); chunk counts; embedding model id+version the index was built with (or 'TF-IDF fallback - no model'); 5 labelled failures

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Corpus 200-500 docs w/ metadata + labelled queries (generator + seed stated; nothing downloaded)
- [ ] Two chunking strategies compared with chunk counts; chunk-boundary failure explicitly looked for
- [ ] BM25 baseline vs dense(-fallback) vs hybrid-note recorded; embedding model/query-index match stated (or fallback labelled honestly)
- [ ] Recall@5/MRR/latency per config; pgvector SQL kept markdown-only (state: not executed)
- [ ] Five failures inspected and labelled; one chunking decision changed (Run 2 delta recorded)
- [ ] One failure explained with fix (roadmap)
- [ ] Fresh-clone/repro check passes

## Next step
