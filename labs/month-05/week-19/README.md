# Week 19 - Model adaptation and LoRA baseline

**Goal:** compare prompting, retrieval and fine-tuning, then train a small LoRA adapter guarded behind explicit opt-in and defend the choice with held-out evidence (roadmap Week 19).

Notebook: `03-lora-baseline.ipynb`

| Notebook § | Section in notebook |
|---|---|
| 1 | Intervention-order checklist (prompt -> retrieve -> fine-tune) as a runnable decision function |
| 2 | Synthetic instruction-pair generator (500-2,000 pairs), dedup before split, frozen seed-42 80/10/10 split + data hash + leakage assert (real) |
| 3 | Prompt-only baseline (heuristic stand-in) + real heuristic scorer on the held-out set; per-family scores |
| 4 | Prompt masking (labels -100 on prompt tokens, toy-tokenizer demo) + GUARDED LoRA training cell (transformers/peft importorskip, RUN_LORA opt-in, install note, rank/alpha TODOs) |
| 5 | Adapter-vs-baseline harness: win-rate math (toy-checked), simulated latency/cost-per-1k accounting on held-out mock scores |
| 6 | Model card renderer: base model + rank/alpha + data hash + split counts + held-out numbers |

**Setup:** synthetic pairs generated in-notebook (5xx-2k band, deduped); frozen split; mock scorer/outputs are harness demos, not model evidence; the training cell never downloads implicitly - install pinned libraries, pin a base model and set `RUN_LORA=1` for the real run (GPU/hosted trainer).

**Done when:**
- [ ] Intervention decision (prompt/retrieve/fine-tune) recorded with the checklist applied to a real failure
- [ ] Dataset curated: deduped count in 500-2,000, frozen 80/10/10 split, data hash recorded, no cross-split leakage (asserted)
- [ ] Prompt-only baseline measured on held-out data with the real scorer (mock outputs labelled as such)
- [ ] LoRA cell guarded (skip-with-message without libs/opt-in); prompt-token masking demonstrated and asserted
- [ ] Win rate / p95 latency / cost-per-1k vs baseline computed on held-out data; model card complete (base + rank + data hash)
- [ ] `reports/week-19.md` complete; fresh-clone/repro check passes

**Deliverable:** `reports/week-19.md` (template in this folder) + model card from Step 6. Metric: win rate vs prompt-only, latency, cost per 1,000 requests (baseline: prompt-only with the same base model).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

Step mapping (notebook § → roadmap lab task): §1 = theory 1.1 (no lab task), §2 = Lab step 1, §3 = Lab step 2, §4 = Lab step 3 (mask audit + training), §5 = Lab step 4, §6 = Lab step 5 + software model-card gate.
