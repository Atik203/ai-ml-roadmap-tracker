# Week 09 - Tokenizer + data prep

**Goal:** text turned into integers correctly -- tokenization, vocabulary, embeddings and context limits, with the tokenizer versioned like the model (roadmap Week 9).

Notebook: `01-tokenizer-dataprep.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Corpus loading (built-in sample default; optional verified tiny-Shakespeare download) + toy BPE merge loop TODO |
| 2 | Word vs character vs BPE sequence lengths, vocabulary coverage, TF-IDF + linear baseline TODO |
| 3 | Embedding + classifier for one epoch TODO; nearest-neighbour inspection (runnable helper) |
| 4 | Padding masks: runnable NumPy invariance check (pad embeddings change nothing) + torch TODO |
| 5 | Tokenizer card (corpus hash, vocab, special tokens, limits) -- runnable scaffold |

**Setup:** small text corpus (built-in sample repeated/varied by default, no download needed; optional tiny-Shakespeare swap-in, runtime-only -- see `data/README.md`); 80/10/10 split; seed 42; one tokenizer version pinned (hashed) for train and eval. CPU is enough: the 1-epoch embedding classifier runs on the tiny generated labelled corpus in seconds. scikit-learn is needed only for the TF-IDF baseline cell (guarded; the notebook says so if it is missing).

**Done when:**
- [ ] Toy BPE implemented; merges inspected; word-vs-BPE mean tokens/seq and vocab coverage recorded
- [ ] TF-IDF baseline vs embedding classifier (1 epoch) compared on the same split: accuracy/F1
- [ ] Padding-mask check passes: padded positions do not affect pooled output/loss
- [ ] Tokenizer card filled in (corpus, vocab, special tokens, limits) and pasted into the report
- [ ] `reports/week-09.md` complete (coverage + tokens/seq vs TF-IDF); fresh-clone/repro check passes

**Deliverable:** `reports/week-09.md` (template in this folder). Metric: coverage + tokens/seq vs the TF-IDF baseline.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
