# Week 17 - Bounded tool loop

**Goal:** build the smallest useful agent loop, then make stopping conditions and permissions explicit before any autonomy is added (roadmap Week 17).

Notebook: `01-bounded-tool-loop.ipynb` (+ `agent_tools.py` helper)

| Notebook § | Section in notebook |
|---|---|
| 1 | Tool contracts: search / calculator / read-only sandbox reader with JSON schemas + typed errors; allowlist + sandbox containment enforced (real) |
| 2 | Bounded loop engine: max 8 steps, no-progress detector, success check; loop demo + step-limit demo (real) |
| 3 | 20-task run with full trace logging (tool, args, result hash) vs no-tools baseline (real engine, scripted mock policy) |
| 4 | Failure classification F1 selection / F2 argument / F3 state / F4 permission - one real demo per category |
| 5 | Run table; TODOs: real policy prompting logic, classifier refinement, context budget, approval-only tool |

**Setup:** three tools in a temp-dir sandbox; 20 deterministic tasks; maximum eight steps; scripted mock policy (no LLM calls, no keys) - students swap the policy behind the same interface.

**Done when:**
- [ ] Three typed tools with JSON schemas + typed errors; allowlist denial and sandbox escape both enforced in code
- [ ] Bounded loop stops on success check, step limit (8) and no-progress; both failure demos stop as asserted
- [ ] 20 tasks run with trace logging (tool/args/result hash); success rate, steps/task, tool-error rate recorded vs no-tools baseline
- [ ] Every failure classified F1/F2/F3/F4 with a runnable demo per category
- [ ] `reports/week-17.md` complete (success/steps/tool-error + one failure explained); fresh-clone/repro check passes

**Deliverable:** `reports/week-17.md` (template in this folder). Metric: task success rate, steps per task, tool-error rate (baseline: single prompt with no tools).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.

Step mapping (notebook § → roadmap lab task): §1 = Lab steps 1+3, §2 = Lab step 2, §3 = Lab step 4, §4 = Lab step 5, §5 = record (no lab task).
