"""Week 18 helper: typed workflow state + sqlite checkpoints + idempotent send.

Real/runnable, stdlib-only (sqlite3), no network. Executors and the approver
are deterministic mocks standing in for LLM/external steps; the graph runner,
checkpoint/resume, approval gate and idempotency-key dedup are real code.

Workflow: research -> draft -> (approval gate) -> send
  * state is checkpointed to sqlite AFTER each node (input/output/decision)
  * a simulated crash after draft resumes from the draft checkpoint and
    does NOT repeat research
  * the side-effecting `send` step is wrapped in an idempotency key:
    a duplicate delivery with the same key performs exactly one send

Student TODO (notebook): graph-design choices (node split, retry policy,
which actions need approval) and replacing the mock executors/approver.
"""

from __future__ import annotations

import copy
import hashlib
import json
import re
import sqlite3
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

NODE_ORDER = ["research", "draft", "approval", "send"]


class OrchestrationError(Exception):
    pass


class SimulatedCrash(OrchestrationError):
    """Raised internally to model process death after a checkpoint."""
    pass


class TransientNodeError(OrchestrationError):
    """Retryable node failure (safe to retry: no side effect committed yet)."""
    retryable = True


# --------------------------------------------------------------------------
# Typed state
# --------------------------------------------------------------------------

@dataclass
class WorkflowState:
    run_id: str
    task: str
    research_notes: list = field(default_factory=list)
    draft: str | None = None
    approval: str = "pending"          # pending | approved | rejected
    approval_decided_by: str | None = None
    sent: dict | None = None
    status: str = "pending"            # pending|running|awaiting_approval|...
    completed_nodes: list = field(default_factory=list)
    memory_items: list = field(default_factory=list)  # long-term memory dicts: text/source/timestamp/expiry/quarantined

    @classmethod
    def initial(cls, run_id: str, task: str) -> "WorkflowState":
        return cls(run_id=run_id, task=task, status="pending")

    def mark_completed(self, node: str) -> None:
        if node not in self.completed_nodes:
            self.completed_nodes.append(node)

    def is_completed(self, node: str) -> bool:
        return node in self.completed_nodes

    def to_dict(self) -> dict:
        return {"run_id": self.run_id, "task": self.task,
                "research_notes": list(self.research_notes), "draft": self.draft,
                "approval": self.approval,
                "approval_decided_by": self.approval_decided_by,
                "sent": copy.deepcopy(self.sent), "status": self.status,
                "completed_nodes": list(self.completed_nodes),
                "memory_items": copy.deepcopy(self.memory_items)}

    @classmethod
    def from_dict(cls, data: dict) -> "WorkflowState":
        return cls(run_id=data["run_id"], task=data["task"],
                   research_notes=list(data.get("research_notes", [])),
                   draft=data.get("draft"), approval=data.get("approval", "pending"),
                   approval_decided_by=data.get("approval_decided_by"),
                   sent=copy.deepcopy(data.get("sent")),
                   status=data.get("status", "pending"),
                   completed_nodes=list(data.get("completed_nodes", [])),
                   memory_items=copy.deepcopy(data.get("memory_items", [])))

    def clone(self) -> "WorkflowState":
        return WorkflowState.from_dict(self.to_dict())

    def draft_hash(self) -> str:
        return hashlib.sha256((self.draft or "").encode("utf-8")).hexdigest()[:12]

    def send_idempotency_key(self) -> str:
        return f"{self.run_id}:send:{self.draft_hash()}"


# --------------------------------------------------------------------------
# Sqlite checkpoint store (+ idempotency-key dedup table)
# --------------------------------------------------------------------------

_SCHEMA = """
CREATE TABLE IF NOT EXISTS checkpoints (
    run_id     TEXT NOT NULL,
    seq        INTEGER NOT NULL,
    node       TEXT NOT NULL,
    state_json TEXT NOT NULL,
    PRIMARY KEY (run_id, seq)
);
CREATE TABLE IF NOT EXISTS processed_keys (
    idem_key   TEXT PRIMARY KEY,
    run_id     TEXT NOT NULL,
    node       TEXT NOT NULL,
    result_json TEXT
);
"""


class CheckpointStore:
    """Append-only checkpoints keyed by (run_id, seq) + processed-key dedup."""

    def __init__(self, db_path: str | Path):
        self.db_path = str(db_path)
        conn = self._connect()
        try:
            conn.executescript(_SCHEMA)
            conn.commit()
        finally:
            conn.close()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    # -- checkpoints ---------------------------------------------------------
    def save(self, run_id: str, node: str, state: WorkflowState) -> int:
        conn = self._connect()
        try:
            row = conn.execute(
                "SELECT COALESCE(MAX(seq), 0) AS mx FROM checkpoints WHERE run_id = ?",
                (run_id,)).fetchone()
            seq = int(row["mx"]) + 1
            conn.execute(
                "INSERT INTO checkpoints (run_id, seq, node, state_json) VALUES (?, ?, ?, ?)",
                (run_id, seq, node, json.dumps(state.to_dict(), sort_keys=True)))
            conn.commit()
            return seq
        finally:
            conn.close()

    def load_latest(self, run_id: str) -> WorkflowState | None:
        rec = self.load_latest_record(run_id)
        return rec[1] if rec else None

    def load_latest_record(self, run_id: str) -> tuple[str, WorkflowState, int] | None:
        conn = self._connect()
        try:
            row = conn.execute(
                "SELECT node, seq, state_json FROM checkpoints WHERE run_id = ? "
                "ORDER BY seq DESC LIMIT 1", (run_id,)).fetchone()
            if row is None:
                return None
            return row["node"], WorkflowState.from_dict(json.loads(row["state_json"])), int(row["seq"])
        finally:
            conn.close()

    def checkpoints(self, run_id: str) -> list[dict]:
        conn = self._connect()
        try:
            rows = conn.execute(
                "SELECT seq, node, state_json FROM checkpoints WHERE run_id = ? ORDER BY seq",
                (run_id,)).fetchall()
            return [{"seq": int(r["seq"]), "node": r["node"],
                     "state": WorkflowState.from_dict(json.loads(r["state_json"]))}
                    for r in rows]
        finally:
            conn.close()

    # -- idempotency keys ------------------------------------------------------
    def try_claim_key(self, key: str, run_id: str, node: str) -> bool:
        """True if this key is claimed for the first time; False if seen before."""
        conn = self._connect()
        try:
            try:
                conn.execute(
                    "INSERT INTO processed_keys (idem_key, run_id, node, result_json) "
                    "VALUES (?, ?, ?, NULL)", (key, run_id, node))
                conn.commit()
                return True
            except sqlite3.IntegrityError:
                conn.rollback()
                return False
        finally:
            conn.close()

    def record_key_result(self, key: str, result: dict) -> None:
        conn = self._connect()
        try:
            conn.execute("UPDATE processed_keys SET result_json = ? WHERE idem_key = ?",
                         (json.dumps(result, sort_keys=True), key))
            conn.commit()
        finally:
            conn.close()

    def key_result(self, key: str) -> dict | None:
        conn = self._connect()
        try:
            row = conn.execute(
                "SELECT result_json FROM processed_keys WHERE idem_key = ?",
                (key,)).fetchone()
            if row is None or row["result_json"] is None:
                return None
            return json.loads(row["result_json"])
        finally:
            conn.close()

    def has_key(self, key: str) -> bool:
        conn = self._connect()
        try:
            return conn.execute("SELECT 1 FROM processed_keys WHERE idem_key = ?",
                                (key,)).fetchone() is not None
        finally:
            conn.close()


# --------------------------------------------------------------------------
# Mock executors + approver (deterministic; no LLM, no network)
# --------------------------------------------------------------------------


def active_memory_items(state: "WorkflowState") -> list:
    """Long-term memory minus quarantined/expired items (draft input filter).

    Expiry is an ISO date string; items without expiry never expire.
    Quarantining an item excludes it from draft input without deleting the
    checkpoint that cited it.
    """
    from datetime import date

    today = date.today().isoformat()
    out = []
    for m in state.memory_items or []:
        if not isinstance(m, dict) or m.get("quarantined"):
            continue
        exp = str(m.get("expiry") or "")
        if exp and exp < today:
            continue
        out.append(m)
    return out

@dataclass
class MockExecutors:
    """research/draft/send stand-ins. `outbox` is the ONLY side effect."""

    outbox: list = field(default_factory=list)
    calls: Counter = field(default_factory=Counter)
    transient_failures: dict = field(default_factory=dict)  # node -> failures left

    def _maybe_fail(self, node: str) -> None:
        self.calls[node] += 1
        if self.transient_failures.get(node, 0) > 0:
            self.transient_failures[node] -= 1
            raise TransientNodeError(f"transient failure injected at {node}")

    def research(self, task: str) -> list[str]:
        self._maybe_fail("research")
        keywords = re.findall(r"[a-zA-Z]{3,}", task)
        topic = " ".join(keywords[:6]) or "the requested topic"
        return [f"Key facts about {topic}: retrieved from the sandbox index.",
                f"Source note: cite the sandbox docs when drafting about {topic}."]

    def draft(self, state: WorkflowState) -> str:
        self._maybe_fail("draft")
        # Memory tiers: only active (non-quarantined, unexpired) long-term
        # items may enter draft input; quarantined items stay in state.
        mem_texts = [str(m.get("text", "")) for m in active_memory_items(state) if m.get("text")]
        notes = "; ".join(list(state.research_notes) + mem_texts)
        return (f"Subject: Update on your request\n\n"
                f"Hello,\nHere is the update you asked for: {notes}\n"
                f"Thanks for your patience.")

    def send(self, state: WorkflowState, idempotency_key: str) -> dict:
        self._maybe_fail("send")
        message = {"message_id": f"msg-{idempotency_key[-6:]}",
                   "idempotency_key": idempotency_key,
                   "to": "recipient@example.invalid",
                   "body": state.draft}
        self.outbox.append(message)  # the side effect the key must protect
        return message


@dataclass
class MockApprover:
    """Approval-gate stub: deterministic decision + simulated review latency."""

    decision: str = "approved"        # approved | rejected
    decided_by: str = "mock-reviewer"
    latency_ms: int = 1200
    calls: int = 0

    def __call__(self, state: WorkflowState) -> str:
        self.calls += 1
        return self.decision


# --------------------------------------------------------------------------
# Graph runner: checkpoint after each node, resume, approval gate, dedup send
# --------------------------------------------------------------------------

@dataclass
class WorkflowResult:
    run_id: str
    status: str                      # completed|rejected|crashed|awaiting_approval
    state: WorkflowState
    trace: list = field(default_factory=list)
    nodes_executed: list = field(default_factory=list)
    duplicates_suppressed: int = 0
    approval_latency_ms: int = 0
    resumed_from_checkpoint: str | None = None

    def to_dict(self) -> dict:
        return {"run_id": self.run_id, "status": self.status,
                "nodes_executed": list(self.nodes_executed),
                "duplicates_suppressed": self.duplicates_suppressed,
                "approval_latency_ms": self.approval_latency_ms,
                "resumed_from_checkpoint": self.resumed_from_checkpoint,
                "state": self.state.to_dict(), "trace": list(self.trace)}


def _idempotency_key(state: WorkflowState) -> str:
    return state.send_idempotency_key()


def deliver_once(state: WorkflowState, store: CheckpointStore,
                 executors: MockExecutors) -> tuple[dict, bool]:
    """Public duplicate-delivery primitive: (result, was_duplicate).

    First delivery with a given idempotency key executes the send and records
    the result; any later delivery with the same key returns the recorded
    result WITHOUT touching the outbox again.
    """
    key = _idempotency_key(state)
    existing = store.key_result(key)
    if existing is not None:
        return existing, True
    if store.has_key(key):  # claimed but result not yet recorded (in-flight)
        raise OrchestrationError(f"idempotency key {key!r} claimed but has no result yet")
    message = executors.send(state, key)
    store.try_claim_key(key, state.run_id, "send")
    store.record_key_result(key, message)
    return message, False


def _run_node_with_retry(node: str, fn: Callable[[], Any], trace: list,
                         max_retries: int) -> Any:
    attempt = 0
    while True:
        try:
            value = fn()
            trace.append({"event": "node_ok", "node": node, "attempt": attempt + 1})
            return value
        except TransientNodeError as exc:
            attempt += 1
            trace.append({"event": "node_transient_error", "node": node,
                          "attempt": attempt, "error": str(exc)})
            if attempt > max_retries:
                raise


def _execute(state: WorkflowState, store: CheckpointStore, executors: MockExecutors,
             approver: MockApprover, fail_after: str | None,
             max_retries: int, resumed_from: str | None) -> WorkflowResult:
    result = WorkflowResult(run_id=state.run_id, status="running", state=state,
                            resumed_from_checkpoint=resumed_from)
    state.status = "running"

    def checkpoint(node: str) -> None:
        seq = store.save(state.run_id, node, state)
        result.trace.append({"event": "checkpoint", "node": node, "seq": seq})
        result.nodes_executed.append(node)

    def maybe_crash(node: str) -> bool:
        if fail_after == node:
            result.trace.append({"event": "simulated_crash_after", "node": node})
            result.status = "crashed"
            state.status = "crashed"
            return True
        return False

    # research ---------------------------------------------------------------
    if not state.is_completed("research"):
        state.research_notes = _run_node_with_retry(
            "research", lambda: executors.research(state.task), result.trace, max_retries)
        state.mark_completed("research")
        checkpoint("research")
        if maybe_crash("research"):
            return result

    # draft --------------------------------------------------------------------
    if not state.is_completed("draft"):
        state.draft = _run_node_with_retry(
            "draft", lambda: executors.draft(state), result.trace, max_retries)
        state.mark_completed("draft")
        checkpoint("draft")
        if maybe_crash("draft"):
            return result

    # approval gate (before the risky action; approval is a STATE) ------------
    if not state.is_completed("approval"):
        if state.approval == "pending":
            state.status = "awaiting_approval"
            checkpoint("approval_pending")
            result.trace.append({"event": "approval_requested", "node": "approval"})
            decision = approver(state)
            result.approval_latency_ms = int(getattr(approver, "latency_ms", 0))
            state.approval = decision
            state.approval_decided_by = getattr(approver, "decided_by", "approver")
            result.trace.append({"event": "approval_decided", "node": "approval",
                                 "decision": decision,
                                 "latency_ms": result.approval_latency_ms})
        state.mark_completed("approval")
        checkpoint("approval")
        if state.approval != "approved":
            state.status = "rejected"
            result.status = "rejected"
            return result
        if maybe_crash("approval"):
            return result

    # send (side-effecting; idempotency-key dedup at the boundary) -------------
    if not state.is_completed("send"):
        key = _idempotency_key(state)

        def do_send() -> dict:
            existing = store.key_result(key)
            if existing is not None:
                return existing
            message = executors.send(state, key)
            store.try_claim_key(key, state.run_id, "send")
            store.record_key_result(key, message)
            return message

        state.sent = _run_node_with_retry("send", do_send, result.trace, max_retries)
        if store.key_result(key) is not None and executors.calls.get("send", 0) == 0:
            result.duplicates_suppressed += 1
        state.mark_completed("send")
        state.status = "completed"
        checkpoint("send")

    result.status = state.status if state.status in ("completed", "rejected") else "completed"
    state.status = "completed" if result.status == "completed" else state.status
    return result


def run_workflow(state: WorkflowState, store: CheckpointStore,
                 executors: MockExecutors | None = None,
                 approver: MockApprover | None = None,
                 fail_after: str | None = None, max_retries: int = 1) -> WorkflowResult:
    """Run research->draft->(approval)->send, checkpointing after each node.

    fail_after=<node> injects a simulated crash right after that node's
    checkpoint (failure injection for the resume demo).
    """
    return _execute(state, store, executors or MockExecutors(),
                    approver or MockApprover(), fail_after, max_retries,
                    resumed_from=None)


def resume_workflow(store: CheckpointStore, run_id: str,
                    executors: MockExecutors | None = None,
                    approver: MockApprover | None = None,
                    fail_after: str | None = None,
                    max_retries: int = 1) -> WorkflowResult:
    """Resume from the LATEST checkpoint; completed nodes are not repeated."""
    record = store.load_latest_record(run_id)
    if record is None:
        raise OrchestrationError(f"no checkpoint found for run_id {run_id!r}")
    node, state, _seq = record
    if state.status in ("crashed", "running"):
        state.status = "running"
    return _execute(state, store, executors or MockExecutors(),
                    approver or MockApprover(), fail_after, max_retries,
                    resumed_from=node)
