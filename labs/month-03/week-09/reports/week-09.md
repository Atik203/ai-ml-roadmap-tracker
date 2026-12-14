# Week 09 - Tokenizer + data prep lab report

## Question & setup
Dataset / split / seed:
Devices / environment (torch version, CPU/GPU):

## Baseline vs changed metric
Metric for this week: accuracy/F1 vs TF-IDF baseline | mean tokens per sequence | vocabulary coverage

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline | | |
| 2 | Change one variable | | |
| 3 | Repeat (fixed seed 42) | | |

Tokenizer card (paste the filled version): corpus / vocab size / merges / special tokens / max length / corpus hash (16) / tokenizer version:

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Toy BPE merge loop implemented; merges inspected (first merges listed)
- [ ] Word vs BPE: mean tokens/sequence and vocab coverage on held-out text recorded (OOV sentence included)
- [ ] TF-IDF baseline vs embedding classifier (1 epoch, same split/seed 42): accuracy/F1 both recorded
- [ ] Padding-mask check: pooled output/loss identical with extra pad positions (max diff recorded); PAD != EOS stated
- [ ] Tokenizer card complete (corpus, vocab, special tokens, limits) with hash; same tokenizer used train+eval
- [ ] Fresh-clone/repro check passes (notebook runs from a clean checkout, no download required for the default path)

## Next step
