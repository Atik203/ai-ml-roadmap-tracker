# Week 12 - Small GPT and generation lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: validation loss / perplexity | tokens per second | human quality rubric | memorization overlap

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Extra this week: fixed prompts + sampling params per sample (prompt/model version logged) / tokens/sec with vs without KV cache (device stated) / memorization overlap per training-prefix prompt / rubric scores:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Small GPT trained or loaded (state which; checkpoint is local-only, never committed); val loss/perplexity on held-out data vs bigram+greedy baseline
- [ ] Greedy / temperature / top-k / top-p decoding implemented; edge cases checked (T=0 greedy, k=1 greedy, p=1 plain sampling)
- [ ] Same prompt at three temperatures: samples saved and compared (repetition/coherence trade described)
- [ ] KV cache: tokens/sec with vs without on the same prompt/token count (warmup + repeats; device stated; cache memory bound stated)
- [ ] Human quality rubric filled on fixed prompts; memorization check run (training-prefix overlap reported next to the rubric)
- [ ] One failure explained (NaN / repetition loop / leaked evaluation) with fix
- [ ] Month 3 oral/coding assessment done (next-token prediction, top-k vs top-p, KV-cache cost outlines)
- [ ] Fresh-clone/repro check passes

## Next step
