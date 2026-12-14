# Labs - Month 3 (NLP, transformers & LLMs)

| Week | Notebook | Theme | Roadmap metric |
|---|---|---|---|
| 09 | `week-09/01-tokenizer-dataprep.ipynb` | Toy BPE merge loop, word-vs-BPE sequence lengths + coverage, padding-mask loss check, tokenizer card | Accuracy/F1 vs TF-IDF baseline - mean tokens/seq - vocabulary coverage |
| 10 | `week-10/02-attention.ipynb` | Scaled dot-product attention from scratch (NumPy + PyTorch) verified vs `F.scaled_dot_product_attention`, causal mask (future weights exactly 0), multi-head shapes, copy task | Copy-task loss (vs mean-pooling baseline) - attention memory vs sequence length |
| 11 | `week-11/03-transformer-block.ipynb` | Pre-norm transformer block with shape asserts, 2-block stack, tiny char-LM (few hundred steps), positional/pre-vs-post-norm ablations | Val loss / perplexity vs bigram baseline - parameter count |
| 12 | `week-12/04-small-gpt.ipynb` | Assemble/train small GPT (reuse Week 11 block), greedy/temperature/top-k/top-p decoding, KV-cache tokens/sec, memorization check + human rubric | Val loss/perplexity - tokens/sec - quality rubric - memorization overlap |

Run all notebooks from their week folder (`cd labs/month-03/week-1X`). Seed is 42 throughout. Datasets are built-in samples by default; tiny-Shakespeare is an optional runtime download into each week's local `data/` folder (verified URL in the notebooks and `data/README.md` files) -- nothing dataset-sized is committed. Weekly evidence goes in each week's `reports/` folder (`reports/week-1X.md`).
