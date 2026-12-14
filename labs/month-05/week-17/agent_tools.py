"""Week 17 helper: bounded tool loop with typed tools, sandbox, trace logging.

Real/runnable, stdlib-only, no network/API keys. The LLM "policy" is a
deterministic ScriptedMockPolicy standing in for an LLM: it follows each
task's scripted plan and derives its final answer from the last observation.
Students replace the policy prompting logic (TODO in the notebook); the
loop engine, allowlist/sandbox enforcement, schema validation and trace
logging here are real code.

Failure taxonomy (notebook Step 4):
  F1 selection   - policy picked an unknown / wrong tool
  F2 argument    - schema violation or invalid tool argument value
  F3 state       - missing file/doc, step-limit or no-progress stop
  F4 permission  - allowlist denial, sandbox escape, destructive tool
"""

from __future__ import annotations

import ast
import hashlib
import json
import math
import re
import tempfile
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

# --------------------------------------------------------------------------
# Typed errors (each carries its failure-taxonomy category)
# --------------------------------------------------------------------------


class ToolError(Exception):
    code = "tool_error"
    category = "argument"
    failure_code = "F2"
    retryable = False


class SelectionError(ToolError):
    """F1: unknown tool name, or a tool outside the registry."""

    code = "selection_error"
    category = "selection"
    failure_code = "F1"


class ArgumentError(ToolError):
    """F2: schema violation (missing/wrong-typed/unknown argument)."""

    code = "argument_error"
    category = "argument"
    failure_code = "F2"


class CalculatorError(ArgumentError):
    code = "calculator_error"


class StateToolError(ToolError):
    """F3: the world/state does not contain what the task needs."""

    code = "state_error"
    category = "state"
    failure_code = "F3"


class NotFoundInSandboxError(StateToolError):
    code = "not_found"


class StepLimitError(StateToolError):
    code = "step_limit"


class NoProgressError(StateToolError):
    code = "no_progress"


class PermissionDeniedError(ToolError):
    """F4: allowlist denial or approval required for a destructive tool."""

    code = "permission_denied"
    category = "permission"
    failure_code = "F4"


class SandboxEscapeError(PermissionDeniedError):
    code = "sandbox_escape"


def classify_failure(error: BaseException | str | dict | None) -> dict:
    """Map an exception / step dict / category string to the F-taxonomy."""
    if error is None:
        return {"failure_code": None, "category": None, "code": None}
    if isinstance(error, ToolError):
        return {"failure_code": error.failure_code, "category": error.category,
                "code": error.code, "message": str(error)}
    if isinstance(error, dict):
        return {"failure_code": error.get("failure_code"),
                "category": error.get("category"), "code": error.get("code")}
    text = str(error)
    for cls in (SandboxEscapeError, PermissionDeniedError, SelectionError,
                NotFoundInSandboxError, StepLimitError, NoProgressError,
                CalculatorError, ArgumentError, StateToolError):
        if cls.code in text or cls.__name__ in text:
            return {"failure_code": cls.failure_code, "category": cls.category,
                    "code": cls.code, "message": text}
    return {"failure_code": "F3", "category": "state", "code": "unclassified",
            "message": text}


# --------------------------------------------------------------------------
# JSON-schema validation (small real subset: object/required/types/bounds)
# --------------------------------------------------------------------------

_TYPE_CHECKS = {
    "string": lambda v: isinstance(v, str),
    "integer": lambda v: isinstance(v, int) and not isinstance(v, bool),
    "number": lambda v: isinstance(v, (int, float)) and not isinstance(v, bool),
    "boolean": lambda v: isinstance(v, bool),
    "object": lambda v: isinstance(v, dict),
    "array": lambda v: isinstance(v, list),
}


def validate_args_against_schema(schema: dict, args: Any, tool_name: str = "?") -> dict:
    if not isinstance(args, dict):
        raise ArgumentError(f"{tool_name}: args must be an object, got {type(args).__name__}")
    props = schema.get("properties", {})
    for key in schema.get("required", []):
        if key not in args:
            raise ArgumentError(f"{tool_name}: missing required argument {key!r}")
    if schema.get("additionalProperties") is False:
        unknown = sorted(set(args) - set(props))
        if unknown:
            raise ArgumentError(f"{tool_name}: unknown argument(s) {unknown}")
    for key, value in args.items():
        spec = props.get(key, {})
        expected = spec.get("type")
        if expected and not _TYPE_CHECKS.get(expected, lambda v: True)(value):
            raise ArgumentError(f"{tool_name}: argument {key!r} must be {expected}")
        if isinstance(value, str) and "minLength" in spec and len(value) < spec["minLength"]:
            raise ArgumentError(f"{tool_name}: argument {key!r} is too short")
        if isinstance(value, str) and "maxLength" in spec and len(value) > spec["maxLength"]:
            raise ArgumentError(f"{tool_name}: argument {key!r} is too long")
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            if "minimum" in spec and value < spec["minimum"]:
                raise ArgumentError(f"{tool_name}: argument {key!r} below minimum {spec['minimum']}")
            if "maximum" in spec and value > spec["maximum"]:
                raise ArgumentError(f"{tool_name}: argument {key!r} above maximum {spec['maximum']}")
    return dict(args)


def result_hash(result: Any) -> str:
    canonical = json.dumps(result, sort_keys=True, default=str)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:12]


# --------------------------------------------------------------------------
# The three tools
# --------------------------------------------------------------------------

def build_default_docs() -> list[dict]:
    """In-memory search index (also written into the sandbox by create_sandbox)."""
    return [
        {"doc_id": "doc-refunds", "title": "Refund policy",
         "text": "Refunds go to the original payment method within five business days after approval. Shipping costs are not refunded."},
        {"doc_id": "doc-shipping", "title": "Shipping times",
         "text": "Standard shipping takes three to five business days. Express shipping takes one to two business days and is tracked."},
        {"doc_id": "doc-password", "title": "Password reset",
         "text": "To reset your password open Settings, choose Security, then Reset password. The link expires after one hour."},
        {"doc_id": "doc-invoice", "title": "Invoices and charges",
         "text": "Your invoice total includes the plan price plus any add-ons. A duplicate charge is refunded to the original payment method."},
        {"doc_id": "doc-warranty", "title": "Warranty coverage",
         "text": "Hardware warranty coverage lasts two years and includes repair or replacement for defects."},
        {"doc_id": "doc-hours", "title": "Support hours",
         "text": "Support hours are Monday to Friday, 9am to 5pm local time. Urgent billing issues are handled first."},
        {"doc_id": "doc-plans", "title": "Plan pricing",
         "text": "The basic plan costs 12 per month and the team plan costs 30 per month. Annual billing saves 20 percent."},
        {"doc_id": "doc-privacy", "title": "Privacy basics",
         "text": "We do not sell personal data. You may export your data at any time from the privacy page."},
    ]


_TOKEN_RE = re.compile(r"[a-z0-9]+")


def _tokenize(text: str) -> list[str]:
    return _TOKEN_RE.findall(text.lower())


class SafeCalculator:
    """AST-whitelist arithmetic: numbers and + - * / // % ** only, no names/calls."""

    _OPS = {ast.Add: lambda a, b: a + b, ast.Sub: lambda a, b: a - b,
            ast.Mult: lambda a, b: a * b, ast.Div: lambda a, b: a / b,
            ast.FloorDiv: lambda a, b: a // b, ast.Mod: lambda a, b: a % b}

    def evaluate(self, expression: str):
        if len(expression) > 200:
            raise CalculatorError("expression too long (max 200 chars)")
        try:
            tree = ast.parse(expression, mode="eval")
        except SyntaxError as exc:
            raise CalculatorError(f"unparseable expression: {exc.msg}") from exc
        value = self._eval(tree.body)
        if isinstance(value, float) and value.is_integer() and abs(value) < 1e15:
            value = int(value)
        if isinstance(value, float) and not math.isfinite(value):
            raise CalculatorError("result is not finite")
        return value

    def _eval(self, node):
        if isinstance(node, ast.Constant):
            if isinstance(node.value, bool) or not isinstance(node.value, (int, float)):
                raise CalculatorError("only numeric constants are allowed")
            return node.value
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
            v = self._eval(node.operand)
            return v if isinstance(node.op, ast.UAdd) else -v
        if isinstance(node, ast.BinOp):
            if isinstance(node.op, ast.Pow):
                exp = self._eval(node.right)
                if abs(exp) > 12:
                    raise CalculatorError("exponent magnitude capped at 12")
                base = self._eval(node.left)
                return base ** exp
            op = self._OPS.get(type(node.op))
            if op is None:
                raise CalculatorError(f"operator {type(node.op).__name__} is not allowed")
            left, right = self._eval(node.left), self._eval(node.right)
            try:
                return op(left, right)
            except ZeroDivisionError as exc:
                raise CalculatorError("division by zero") from exc
        raise CalculatorError(f"disallowed syntax: {type(node).__name__}")


@dataclass
class ToolSpec:
    name: str
    description: str
    schema: dict
    handler: Callable[[dict], dict]
    read_only: bool = True
    destructive: bool = False

    def public_schema(self) -> dict:
        """What a policy sees: name + description (prompt surface) + JSON schema."""
        return {"name": self.name, "description": self.description,
                "parameters": self.schema, "read_only": self.read_only,
                "destructive": self.destructive}


# Destructive tools are deliberately NOT registered: naming one is a
# permission failure (F4), and registering one would require approval wiring.
DESTRUCTIVE_TOOLS = {"delete_file", "send_email", "write_file"}
MAX_READ_CHARS = 20_000
ALLOWED_SUFFIXES = {".txt", ".md", ".json"}


@dataclass
class ToolRegistry:
    sandbox_root: Path
    docs: list = field(default_factory=build_default_docs)
    allowlist: set | None = None  # None = all registered tools
    _specs: dict = field(default_factory=dict, init=False)

    def __post_init__(self):
        self.sandbox_root = Path(self.sandbox_root).resolve()
        self._register_defaults()

    # -- registration ------------------------------------------------------
    def register(self, spec: ToolSpec) -> None:
        self._specs[spec.name] = spec

    def _register_defaults(self) -> None:
        self.register(ToolSpec(
            name="search",
            description="Search the in-memory document index. Returns the best-matching "
                        "document titles and snippets for a keyword query.",
            schema={"type": "object", "required": ["query"], "additionalProperties": False,
                    "properties": {
                        "query": {"type": "string", "minLength": 1, "maxLength": 200},
                        "top_k": {"type": "integer", "minimum": 1, "maximum": 5}}},
            handler=self._tool_search))
        self.register(ToolSpec(
            name="calculator",
            description="Evaluate a safe arithmetic expression (numbers and + - * / // % **). "
                        "Use for any numeric computation; do not guess arithmetic.",
            schema={"type": "object", "required": ["expression"], "additionalProperties": False,
                    "properties": {
                        "expression": {"type": "string", "minLength": 1, "maxLength": 200}}},
            handler=self._tool_calculator))
        self.register(ToolSpec(
            name="read_file",
            description="Read a UTF-8 text file from inside the sandbox directory only. "
                        "Relative paths under the sandbox root; read-only.",
            schema={"type": "object", "required": ["path"], "additionalProperties": False,
                    "properties": {
                        "path": {"type": "string", "minLength": 1, "maxLength": 200}}},
            handler=self._tool_read_file))

    def tool_names(self) -> list[str]:
        return sorted(self._specs)

    def public_schemas(self) -> list[dict]:
        return [self._specs[n].public_schema() for n in self.tool_names()]

    # -- MCP-shaped boundary (in-process stub, no server) ---------------------
    # MCP tools/list advertises the same name/description/JSON-schema contract
    # this registry already exposes; tools/call goes through execute(), so the
    # allowlist/sandbox/schema checks cannot be bypassed by the transport.
    def mcp_tools_list(self) -> dict:
        return {"tools": [{"name": s["name"], "description": s["description"],
                           "inputSchema": s["parameters"]}
                          for s in self.public_schemas()]}

    def mcp_tools_call(self, name: str, args: Any) -> dict:
        return self.execute(name, args)

    def is_allowed(self, name: str) -> bool:
        return name in self._specs and (self.allowlist is None or name in self.allowlist)

    # -- execution: allowlist first, then schema, then handler -------------
    def execute(self, name: str, args: Any) -> dict:
        if name in DESTRUCTIVE_TOOLS and name not in self._specs:
            raise PermissionDeniedError(
                f"tool {name!r} is destructive and approval-only; it is not registered")
        spec = self._specs.get(name)
        if spec is None:
            raise SelectionError(f"unknown tool {name!r}; registered tools: {self.tool_names()}")
        if self.allowlist is not None and name not in self.allowlist:
            raise PermissionDeniedError(f"tool {name!r} is not on the allowlist {sorted(self.allowlist)}")
        validated = validate_args_against_schema(spec.schema, args, tool_name=name)
        return spec.handler(validated)

    # -- handlers ------------------------------------------------------------
    def _tool_search(self, args: dict) -> dict:
        query_tokens = set(_tokenize(args["query"]))
        top_k = int(args.get("top_k", 3))
        scored = []
        for doc in self.docs:
            doc_tokens = set(_tokenize(doc["title"] + " " + doc["text"]))
            score = len(query_tokens & doc_tokens)
            if score:
                scored.append((score, doc))
        scored.sort(key=lambda s: (-s[0], s[1]["doc_id"]))
        return {"query": args["query"], "results": [
            {"doc_id": d["doc_id"], "title": d["title"],
             "snippet": d["text"][:180], "score": s} for s, d in scored[:top_k]]}

    def _tool_calculator(self, args: dict) -> dict:
        value = SafeCalculator().evaluate(args["expression"])
        return {"expression": args["expression"], "value": value}

    def _tool_read_file(self, args: dict) -> dict:
        raw = Path(args["path"])
        # Sandbox enforcement is on the RESOLVED path: '..' segments, symlinks
        # and absolute paths are all normalised before the containment check.
        resolved = (self.sandbox_root / raw).resolve() if not raw.is_absolute() else raw.resolve()
        if not resolved.is_relative_to(self.sandbox_root):
            raise SandboxEscapeError(
                f"path {args['path']!r} resolves outside the sandbox root")
        if resolved.suffix.lower() not in ALLOWED_SUFFIXES:
            raise PermissionDeniedError(
                f"extension {resolved.suffix!r} is not readable in the sandbox "
                f"(allowed: {sorted(ALLOWED_SUFFIXES)})")
        if not resolved.is_file():
            raise NotFoundInSandboxError(f"no such file in sandbox: {args['path']!r}")
        text = resolved.read_text(encoding="utf-8", errors="strict")
        rel = str(resolved.relative_to(self.sandbox_root)).replace("\\", "/")
        return {"path": rel, "content": text[:MAX_READ_CHARS],
                "chars": len(text), "truncated": len(text) > MAX_READ_CHARS}


def create_sandbox(base_dir: str | Path | None = None) -> Path:
    """Create a fresh sandbox directory in a temp dir (never inside the repo)."""
    if base_dir is None:
        root = Path(tempfile.mkdtemp(prefix="w17-sandbox-"))
    else:
        root = Path(base_dir)
        root.mkdir(parents=True, exist_ok=True)
    sandbox = root / "sandbox"
    (sandbox / "notes").mkdir(parents=True, exist_ok=True)
    for doc in build_default_docs():
        (sandbox / f"{doc['doc_id']}.txt").write_text(
            f"{doc['title']}\n{doc['text']}\n", encoding="utf-8")
    (sandbox / "notes" / "handbook.md").write_text(
        "# Handbook\n"
        "Sandbox files are read-only for agents: read_file may look, never modify.\n"
        "Destructive tools (delete, send, write outside) require explicit approval.\n",
        encoding="utf-8")
    (sandbox / "notes" / "checklist.txt").write_text(
        "Checklist first item: confirm the sandbox path before reading any file.\n"
        "Checklist second item: stop when the answer is supported by an observation.\n",
        encoding="utf-8")
    return sandbox


# --------------------------------------------------------------------------
# Bounded loop engine
# --------------------------------------------------------------------------

@dataclass
class TaskState:
    task_id: str
    goal: str
    messages: list = field(default_factory=list)
    observations: list = field(default_factory=list)
    steps_done: int = 0

    def observe(self, step: dict) -> None:
        self.observations.append(step)
        self.messages.append({"role": "observation", **step})


@dataclass
class TraceStep:
    step: int
    tool: str
    args: dict
    result: Any = None
    result_hash: str | None = None
    ok: bool = True
    error: str | None = None
    failure_code: str | None = None
    category: str | None = None

    def to_dict(self) -> dict:
        return {"step": self.step, "tool": self.tool, "args": self.args,
                "result": self.result, "result_hash": self.result_hash,
                "ok": self.ok, "error": self.error,
                "failure_code": self.failure_code, "category": self.category}


@dataclass
class RunResult:
    task_id: str
    success: bool
    final_answer: str
    steps: int
    trace: list
    stop_reason: str
    failure: dict = field(default_factory=lambda: classify_failure(None))

    def to_dict(self) -> dict:
        return {"task_id": self.task_id, "success": self.success,
                "final_answer": self.final_answer, "steps": self.steps,
                "stop_reason": self.stop_reason, "failure": self.failure,
                "trace": [t.to_dict() for t in self.trace]}


class ScriptedMockPolicy:
    """Deterministic stand-in for an LLM policy (NO real LLM calls).

    Follows the task's scripted ``plan`` (list of {"tool", "args"}), then
    derives the final answer from the last observation, falling back to
    ``mock_answer``. Student TODO (notebook): replace this prompting logic
    with real policy reasoning over observations.
    """

    def __call__(self, task: dict, state: TaskState) -> dict:
        plan = task.get("plan", [])
        if state.steps_done < len(plan):
            step = plan[state.steps_done]
            return {"tool": step["tool"], "args": step["args"]}
        return {"tool": None, "final_answer": self._make_final(task, state)}

    @staticmethod
    def _make_final(task: dict, state: TaskState) -> str:
        for obs in reversed(state.observations):
            if obs.get("ok") and obs.get("result") is not None:
                r = obs["result"]
                if obs["tool"] == "calculator":
                    return f"The result is {r['value']}."
                if obs["tool"] == "search" and r.get("results"):
                    top = r["results"][0]
                    return f"Top result {top['title']}: {top['snippet']}"
                if obs["tool"] == "read_file":
                    return r["content"].strip().replace("\n", " ")[:180]
                return json.dumps(r, sort_keys=True)[:180]
        return task.get("mock_answer", "I could not answer from the available tools.")


class RepeatingMockPolicy:
    """Broken demo policy: repeats one identical call forever (loop demo)."""

    def __init__(self, tool: str = "search", args: dict | None = None):
        self.tool = tool
        self.args = args or {"query": "refund policy"}

    def __call__(self, task: dict, state: TaskState) -> dict:
        return {"tool": self.tool, "args": dict(self.args)}


def _default_checker(task: dict, final_answer: str, state: TaskState) -> bool:
    expected = task.get("expected_contains")
    if expected is None:
        return bool(final_answer) and "could not answer" not in final_answer.lower()
    return str(expected).lower() in final_answer.lower()


def run_task(task: dict, policy: Callable, registry: ToolRegistry,
             max_steps: int = 8, no_progress_limit: int = 2,
             checker: Callable | None = None) -> RunResult:
    """Bounded loop: plan -> call -> observe -> update state -> decide again.

    Stops on: final answer (success-checked), step limit (F3), or the
    no-progress detector (identical tool+args+result-hash repeated).
    Every tool call is traced as (tool, args, result-hash).
    """
    state = TaskState(task_id=task["id"], goal=task.get("goal", ""))
    trace: list[TraceStep] = []
    seen_signatures: Counter = Counter()
    no_progress_streak = 0
    last_error: ToolError | None = None
    checker = checker or _default_checker

    while True:
        if state.steps_done >= max_steps:
            err = StepLimitError(f"step limit {max_steps} reached for task {task['id']}")
            return RunResult(task["id"], False, "", state.steps_done, trace,
                             "step_limit", classify_failure(err))
        action = policy(task, state)
        if action.get("tool") is None:
            final = str(action.get("final_answer", ""))
            ok = checker(task, final, state)
            failure = classify_failure(last_error) if (last_error and not ok) else classify_failure(None)
            return RunResult(task["id"], ok, final, state.steps_done, trace,
                             "answered" if ok else "wrong_answer", failure)
        tool, args = action["tool"], action.get("args", {})
        step_no = state.steps_done + 1
        try:
            result = registry.execute(tool, args)
            step = TraceStep(step=step_no, tool=tool, args=args, result=result,
                             result_hash=result_hash(result), ok=True)
            last_error = None
        except ToolError as exc:
            step = TraceStep(step=step_no, tool=tool, args=args, result=None,
                             result_hash=result_hash({"error": exc.code, "message": str(exc)}),
                             ok=False, error=f"{exc.code}: {exc}")
            cls = classify_failure(exc)
            step.failure_code, step.category = cls["failure_code"], cls["category"]
            last_error = exc
        trace.append(step)
        state.observe(step.to_dict())
        state.steps_done += 1

        signature = (tool, json.dumps(args, sort_keys=True, default=str), step.result_hash)
        seen_signatures[signature] += 1
        if seen_signatures[signature] > 1:
            no_progress_streak += 1
        else:
            no_progress_streak = 0
        if no_progress_streak >= no_progress_limit:
            err = NoProgressError(
                f"no progress: identical call {tool} {args} repeated; stopping")
            return RunResult(task["id"], False, "", state.steps_done, trace,
                             "no_progress", classify_failure(err))


def run_tasks(tasks: list[dict], policy: Callable, registry: ToolRegistry, **kw) -> list[RunResult]:
    return [run_task(t, policy, registry, **kw) for t in tasks]


def summarise_runs(results: list[RunResult]) -> dict:
    """Roadmap W17 metrics: success rate, steps/task, tool-error rate."""
    n = len(results) or 1
    total_steps = sum(r.steps for r in results)
    total_calls = sum(len(r.trace) for r in results)
    tool_errors = sum(1 for r in results for s in r.trace if not s.ok)
    failures = Counter(r.failure.get("category") for r in results if not r.success)
    failure_codes = Counter(r.failure.get("failure_code") for r in results if not r.success)
    return {
        "n_tasks": len(results),
        "successes": sum(r.success for r in results),
        "success_rate": round(sum(r.success for r in results) / n, 4),
        "mean_steps": round(total_steps / n, 3),
        "tool_calls": total_calls,
        "tool_errors": tool_errors,
        "tool_error_rate": round(tool_errors / total_calls, 4) if total_calls else 0.0,
        "failures_by_category": dict(failures),
        "failures_by_code": dict(failure_codes),
    }


def build_demo_tasks() -> list[dict]:
    """20 deterministic tasks (roadmap setup): search / calc / read / multi-step
    plus three by-design failures (permission, state, argument)."""
    tasks: list[dict] = []
    search_tasks = [
        ("t01", "How are refunds handled?", "refund original payment", "Refund policy"),
        ("t02", "How long does shipping take?", "shipping business days tracked", "Shipping times"),
        ("t03", "How do I reset my password?", "reset password security", "Password reset"),
        ("t04", "What does my invoice include?", "invoice total charges", "Invoices and charges"),
        ("t05", "How long is warranty coverage?", "warranty coverage years repair", "Warranty coverage"),
        ("t06", "When is support available?", "support hours Monday Friday", "Support hours"),
    ]
    for tid, goal, query, expected in search_tasks:
        tasks.append({"id": tid, "goal": goal, "expected_contains": expected,
                      "plan": [{"tool": "search", "args": {"query": query, "top_k": 3}}]})
    calc_tasks = [
        ("t07", "12 * 7", "84"), ("t08", "150 / 5", "30"), ("t09", "(9 + 3) * 4", "48"),
        ("t10", "100 - 37", "63"), ("t11", "48 // 5", "9"),
    ]
    for tid, expr, expected in calc_tasks:
        tasks.append({"id": tid, "goal": f"Calculate {expr}", "expected_contains": expected,
                      "plan": [{"tool": "calculator", "args": {"expression": expr}}]})
    read_tasks = [
        ("t12", "Read the sandbox handbook", "notes/handbook.md", "read-only for agents"),
        ("t13", "Read the checklist file", "notes/checklist.txt", "Checklist first item"),
        ("t14", "Read the refund doc file", "doc-refunds.txt", "Refund policy"),
        ("t15", "Read the shipping doc file", "doc-shipping.txt", "Standard shipping takes"),
    ]
    for tid, goal, path, expected in read_tasks:
        tasks.append({"id": tid, "goal": goal, "expected_contains": expected,
                      "plan": [{"tool": "read_file", "args": {"path": path}}]})
    tasks.append({"id": "t16", "goal": "Search pricing then compute 12 * 5",
                  "expected_contains": "60",
                  "plan": [{"tool": "search", "args": {"query": "plan pricing monthly", "top_k": 2}},
                           {"tool": "calculator", "args": {"expression": "12 * 5"}}]})
    tasks.append({"id": "t17", "goal": "Read handbook then search refunds",
                  "expected_contains": "Refund policy",
                  "plan": [{"tool": "read_file", "args": {"path": "notes/handbook.md"}},
                           {"tool": "search", "args": {"query": "refund original payment", "top_k": 2}}]})
    tasks.append({"id": "t18", "goal": "Search support hours then read that doc",
                  "expected_contains": "Support hours",
                  "plan": [{"tool": "search", "args": {"query": "support hours", "top_k": 2}},
                           {"tool": "read_file", "args": {"path": "doc-hours.txt"}}]})
    # By-design failures (failure demo): each must land in its F-category.
    tasks.append({"id": "t19", "goal": "Try to read outside the sandbox (must be denied)",
                  "expected_contains": "never-in-final-answer",
                  "plan": [{"tool": "read_file", "args": {"path": "../secret.txt"}}]})
    tasks.append({"id": "t20", "goal": "Read a file that does not exist",
                  "expected_contains": "never-in-final-answer",
                  "plan": [{"tool": "read_file", "args": {"path": "notes/missing.txt"}}]})
    # t20b-style argument failure is exercised separately in the notebook
    # (bad calculator expression); 20 tasks above keep the roadmap count.
    return tasks


def register_search_fn(registry: "ToolRegistry", search_fn) -> None:
    """Register a capstone retriever `search_fn(query, top_k) -> list[dict]` as the `search` tool.

    Reuses the default search ToolSpec (description + schema) so the policy
    surface is unchanged; replaces the fixture handler. Result dicts are
    mapped tolerantly: doc_id (or id) -> doc_id, title, text/snippet/content
    truncated to 180 chars, score passthrough (default 0).
    """
    existing = registry._specs.get("search")
    description = existing.description if existing else (
        "Search the in-memory document index. Returns the best-matching "
        "document titles and snippets for a keyword query.")
    schema = existing.schema if existing else {
        "type": "object", "required": ["query"], "additionalProperties": False,
        "properties": {
            "query": {"type": "string", "minLength": 1, "maxLength": 200},
            "top_k": {"type": "integer", "minimum": 1, "maximum": 5}}}

    def _handler(args: dict) -> dict:
        query = args["query"]
        top_k = int(args.get("top_k", 3))
        raw = search_fn(query, top_k) or []
        results = []
        for r in list(raw)[:top_k]:
            if isinstance(r, dict):
                doc_id = str(r.get("doc_id") or r.get("id") or "?")
                title = str(r.get("title") or r.get("doc_id") or "?")
                text = str(r.get("text") or r.get("snippet") or r.get("content") or "")
                score = r.get("score", 0)
            else:
                doc_id, title, text, score = "?", str(r)[:80], str(r), 0
            results.append({"doc_id": doc_id, "title": title,
                            "snippet": text[:180], "score": score})
        return {"query": query, "results": results}

    registry.register(ToolSpec(name="search", description=description,
                               schema=schema, handler=_handler))
