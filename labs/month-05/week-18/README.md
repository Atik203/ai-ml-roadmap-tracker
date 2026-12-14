# Week 18 - Orchestration, checkpoints, approval

**Goal:** replace a fragile chain of prompts with a typed graph that checkpoints, retries, resumes and pauses for a human before the risky action (roadmap Week 18).

Notebook: `02-orchestration-checkpoints.ipynb` (+ `orch_state.py` helper)

| Step | Section in notebook |
|---|---|
| 1 | Graph + typed state: research -> draft -> (approval) -> send, state machine, sequence diagram (mermaid) |
| 2 | Sqlite checkpoint after each node; crash-after-draft injection + resume without repeating research (real) |
| 3 | Idempotency key on send + processed-keys dedup table; duplicate-delivery test = exactly one outbox message (real) |
| 4 | Approval gate as persisted state (pending -> approved/rejected + decided-by + latency); rejected run sends nothing (real) |
| 5 | Run table + 4-scenario suite (normal / crash+resume / rejected / duplicate); TODOs: graph choices, retry policy, real approver |

**Setup:** stdlib sqlite3 checkpoint store in a temp dir; three-step workflow (plus approval gate); mock executors/approver (no LLM/network); failure injection after draft.

**Done when:**
- [ ] Workflow modelled as a graph with typed state; checkpoint saved after each node (incl. approval decision)
- [ ] Crash after draft resumes from checkpoint; research provably not repeated (call counts asserted)
- [ ] Duplicate delivery suppressed by idempotency key; outbox holds exactly one message
- [ ] Approval gate before send: rejected = no send; approved = persisted decision + latency recorded
- [ ] `reports/week-18.md` complete (completion/duplicates/resume/approval latency); fresh-clone/repro check passes

**Deliverable:** `reports/week-18.md` (template in this folder). Metric: completion rate, duplicate actions, resume success, approval latency (baseline: linear script with no persistence).

**Colab:** run the bootstrap cell first — it clones this repo and cd's into this folder (helper imports assume this folder is the working directory).

## Estimated lab time

~5h of lab work this week per the task-card sub-step budget. Notebooks with TODO skeletons run longer if you implement every TODO yourself — budget accordingly.
