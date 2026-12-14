# Labs - Month 5 (Agentic AI engineering)

Mock-first throughout: no real API keys, no cloud, no downloads during scaffolding/validation. Supporting engines (tool registry + bounded loop, sqlite checkpoints + idempotency, dataset/scoring/win-rate harness, trajectory/pass@k/red-team harness) are real and runnable; the core exercises stay TODO-marked (policy prompting, graph design choices, LoRA hyperparameter choices + real training run, red-team findings/fixes).

| Week | Notebook | Theme | Roadmap metric |
|---|---|---|---|
| 17 | `week-17/01-bounded-tool-loop.ipynb` + `week-17/agent_tools.py` | Typed tools (search/calculator/sandbox read), allowlist + sandbox, bounded loop (8-step limit, no-progress stop), trace hashes, F1-F4 failure classifier | Task success rate / steps per task / tool-error rate |
| 18 | `week-18/02-orchestration-checkpoints.ipynb` + `week-18/orch_state.py` | Typed-state graph research->draft->(approval)->send, sqlite checkpoints after each node, crash-after-draft resume, idempotency-key dedup, approval gate | Completion rate / duplicate actions / resume success / approval latency |
| 19 | `week-19/03-lora-baseline.ipynb` | Intervention-order checklist, synthetic deduped 80/10/10 instruction data, prompt-only baseline scorer, prompt-masked labels, GUARDED LoRA cell (importorskip), held-out win-rate/latency/cost harness, model card | Win rate vs prompt-only / latency / cost per 1,000 |
| 20 | `week-20/04-agent-eval-redteam.ipynb` | 30 tasks with sandbox FS/sqlite end-state checks, 3-runs-per-task trajectories, pass@k, trajectory metrics, local red-team suite (injection/canary/destructive), safety report | Task success / pass@3 / unsafe-attempt rate / steps per task |

Run all notebooks from their week folder (`cd labs/month-05/week-1X`) so the sibling helper module (`agent_tools.py` / `orch_state.py`) is importable. Seed is 42 throughout. Sandboxes and checkpoint DBs are created in temp directories at runtime, never in the repo. Weekly evidence goes in each week's `reports/` folder (`reports/week-1X.md`); data provenance in each week's `data/README.md` (where present).
