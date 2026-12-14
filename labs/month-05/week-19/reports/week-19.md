# Week 19 - LoRA baseline lab report

## Question & setup
Dataset / split / seed: synthetic instruction pairs, frozen 80/10/10 split, seed 42; data hash:
Devices / environment (python version; libraries + GPU/hosted trainer for the real run; mock/offline-first here - state any real-model swap):

## Baseline vs changed metric
Metric for this week: win rate vs prompt-only | p95 latency | cost per 1,000 requests

| Run | Configuration | Metric | Note |
|---|---|---|---|
| 1 | Baseline: prompt-only, same base model | | |
| 2 | Change one variable: LoRA adapter (rank/alpha: ) | | |
| 3 | Repeat (fixed seed 42 + frozen split) | | |

Extra this week: intervention decision (prompt/retrieve/fine-tune + evidence); raw/deduped counts + split sizes + data hash; masking audit (prompt labels all -100?); guarded-cell status (skipped with reason / real run details + pinned versions); model card (base model id, rank, alpha, target modules, lr, epochs); mock-vs-real scorer status stated explicitly

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] Intervention-order decision recorded (cheapest intervention that fixes the failure)
- [ ] Dataset deduped (500-2,000), frozen 80/10/10 split, leakage assert passes, data hash recorded
- [ ] Prompt-only baseline scored on held-out data only (never training data/loss)
- [ ] Prompt masking verified; LoRA run guarded or executed with pinned base + recorded hyperparameters
- [ ] Win rate / latency / cost vs baseline on held-out data; model card complete (base + rank + data hash)
- [ ] One failure explained with fix (roadmap; e.g. train gain vanishing on held-out)
- [ ] Fresh-clone/repro check passes (identical mock SUMMARY_W19 + data hash on re-run)

## Next step
