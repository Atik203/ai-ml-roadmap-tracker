# Labs - Month 4 (LLM application engineering & job applications)

Mock-first throughout: no real API keys, no cloud, no downloads during scaffolding/validation. Supporting functions (validators, RRF, BM25, metrics, cost/latency) are real and runnable; the core exercises stay TODO-marked (real-model runs, chunking choice, rerank decision, abstain-threshold tuning, CI gate wiring).

| Week | Notebook | Theme | Roadmap metric |
|---|---|---|---|
| 13 | `week-13/01-prompt-model-comparison.ipynb` | Eval-set builder (30-50), deterministic mock providers, 2 templates x 2 models, JSON-schema validator + retry, failure taxonomy | Accuracy / valid-rate / p50-p95 latency / cost per 1,000 |
| 14 | `week-14/02-semantic-search.ipynb` | Synthetic 320-doc corpus, two chunkers, pure-Python BM25 + TF-IDF lexical baseline, guarded dense (TF-IDF fallback), pgvector SQL (markdown only) | Recall@5 / MRR / retrieval latency |
| 15 | `week-15/03-rag-citations.ipynb` | Hybrid RRF retrieval, guarded reranker, citation validator (source+span), abstain scaffold, tenant-sentinel assert | Correctness / faithfulness / citation precision / p95 |
| 16 | `week-16/04-rag-eval-contract.ipynb` + `week-16/tests/test_contracts.py` | Two-layer eval harness (Recall@k/MRR/accuracy/token-F1), contract concepts, top-3 error report, >2% CI regression gate | Recall@5 / accuracy / faithfulness / p95 / cost + error categories |

Run all notebooks from their week folder (`cd labs/month-04/week-1X`). Seed is 42 throughout. Corpora/eval sets are synthetic and generated in-notebook; dense embeddings and rerankers are guarded opt-ins (explicit, pinned, never implicit downloads). Weekly evidence goes in each week's `reports/` folder (`reports/week-1X.md`); data provenance in each week's `data/README.md` (where present).
