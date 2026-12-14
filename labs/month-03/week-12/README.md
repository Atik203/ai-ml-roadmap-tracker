# Week 12 - Small GPT and generation

**Goal:** train a small GPT, implement the sampling controls, and measure quality, speed and failure modes -- generation is where a language model becomes a product (roadmap Week 12). Closes Month 3.

Notebook: `04-small-gpt.ipynb`

| Step | Section in notebook |
|---|---|
| 1 | Assemble/train small GPT TODO (reuse your completed Week 11 block); char-data scaffolding runnable |
| 2 | Decoding TODOs: greedy / temperature / top-k / top-p loops; runnable NumPy temperature sampler + greedy choice |
| 3 | KV cache TODO vs no-cache; runnable generation timer (tokens/sec both ways, same prompt) |
| 4 | Three-temperature comparison on fixed prompts + human quality rubric (markdown table) |
| 5 | Memorization check (runnable n-gram overlap metric): training-prefix prompts, overlap reported |

**Setup:** tiny Shakespeare with a character tokenizer (built-in sample by default; optional verified download into `data/`, runtime-only -- see `data/README.md`); 2-4 layer GPT, context 128; seed 42; fixed prompts logged with every sample. CPU can train a smoke config and generate slowly (generation timing on CPU is itself a data point -- say which device you measured on); one GPU makes the roadmap run and the KV-cache race much more comfortable. Reusing your Week 11 checkpoint (if you saved one locally) is the honest shortcut the roadmap allows ("train or load") -- record which you did.

**Done when:**
- [ ] Small GPT trained or loaded; val loss/perplexity recorded vs bigram+greedy baseline (held-out val only)
- [ ] Greedy/temperature/top-k/top-p implemented; same-prompt samples at three temperatures saved with params logged
- [ ] Tokens/sec measured with and without KV cache (warmup, repeats, device stated)
- [ ] Human quality rubric filled on fixed prompts; memorization overlap reported next to it (leaked eval ruled out)
- [ ] `reports/week-12.md` complete (val loss/perplexity/tokens-per-sec + rubric + memorization); Month 3 oral/coding assessment noted; fresh-clone/repro check passes

**Deliverable:** `reports/week-12.md` (template in this folder). Metric: val loss/perplexity/tokens-per-sec + quality rubric + memorization check.

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
