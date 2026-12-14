"""Week 25 helper: tiny stdlib-only stub inference server (pure Python).

Real/runnable: ``http.server`` echo endpoint with ``/health`` and ``/ready``,
a bounded-concurrency admission check (429 when saturated) and a max-token
cap. It is NOT a model server: swap the echo handler for a real
OpenAI-compatible/vLLM endpoint behind the same health/readiness contract
(see the guarded cells in ``01-containerized-serving.ipynb``). No GPU, no
network calls out, no API keys.

Run standalone: ``python app_stub.py --port 8000`` then
``curl http://127.0.0.1:8000/health``.
"""

from __future__ import annotations

import argparse
import json
import math
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

READY = threading.Event()
READY.set()  # the stub is ready as soon as it imports; flip clear() to simulate warm-up


# --------------------------------------------------------------------------
# Serving math (real; also exercised directly in the notebook)
# --------------------------------------------------------------------------

def percentile(values, q):
    """q in [0, 100]; nearest-rank percentile. Raises on empty input."""
    if not values:
        raise ValueError("percentile of empty list")
    s = sorted(float(v) for v in values)
    idx = max(0, math.ceil(q / 100 * len(s)) - 1)
    return s[idx]


def latency_stats(latencies_ms):
    """Roadmap W25 service metrics from a list of per-request latencies (ms)."""
    vals = [float(v) for v in latencies_ms]
    if not vals:
        return {"n": 0, "p50_ms": None, "p95_ms": None, "p99_ms": None, "mean_ms": None}
    return {
        "n": len(vals),
        "p50_ms": round(percentile(vals, 50), 3),
        "p95_ms": round(percentile(vals, 95), 3),
        "p99_ms": round(percentile(vals, 99), 3),
        "mean_ms": round(sum(vals) / len(vals), 3),
    }


def kv_cache_bytes_per_token(n_layers, n_kv_heads, head_dim, bytes_per_elem=2):
    """KV-cache memory per token: K and V, per layer/head/dim.

    bytes/token = 2 (K+V) * n_layers * n_kv_heads * head_dim * bytes_per_elem.
    FP16/BF16 storage is 2 bytes/elem; INT8 KV cache would be 1.
    """
    for name, v in [("n_layers", n_layers), ("n_kv_heads", n_kv_heads),
                    ("head_dim", head_dim), ("bytes_per_elem", bytes_per_elem)]:
        if v <= 0:
            raise ValueError(f"{name} must be positive, got {v}")
    return 2 * int(n_layers) * int(n_kv_heads) * int(head_dim) * int(bytes_per_elem)


def kv_cache_total_bytes(n_layers, n_kv_heads, head_dim, context_len, batch_size,
                         bytes_per_elem=2):
    """Total KV cache for one batch: per-token bytes * context * batch."""
    if context_len <= 0 or batch_size <= 0:
        raise ValueError("context_len and batch_size must be positive")
    return (kv_cache_bytes_per_token(n_layers, n_kv_heads, head_dim, bytes_per_elem)
            * int(context_len) * int(batch_size))


def cost_per_1k_tokens_per_second(n_requests, input_tokens, output_tokens,
                                  tokens_per_second, price_per_hour_usd):
    """GPU-time cost per 1,000 requests (roadmap W25 worked-example style).

    Roadmap worked example: 1,000 requests/day at 500 in + 300 out tokens
    = 800k tokens; at 2,000 tok/s = 400 s; at $2/hour =~ $0.22/day, i.e.
    about $0.22 per 1,000 requests.
    """
    total_tokens = int(n_requests) * (int(input_tokens) + int(output_tokens))
    if tokens_per_second <= 0:
        raise ValueError("tokens_per_second must be positive")
    seconds = total_tokens / float(tokens_per_second)
    total_cost = seconds / 3600.0 * float(price_per_hour_usd)
    per_1k = total_cost / (int(n_requests) / 1000.0) if n_requests else 0.0
    return {"n_requests": int(n_requests), "total_tokens": total_tokens,
            "compute_seconds": round(seconds, 3),
            "total_cost_usd": round(total_cost, 6),
            "cost_per_1k_requests_usd": round(per_1k, 6)}


def cost_per_1k_token_priced(n_requests, input_tokens, output_tokens,
                             price_in_per_1m, price_out_per_1m):
    """Hosted-endpoint cost per 1,000 requests from per-1M-token prices."""
    per_req = (int(input_tokens) / 1e6 * float(price_in_per_1m)
               + int(output_tokens) / 1e6 * float(price_out_per_1m))
    return {"cost_per_request_usd": per_req,
            "cost_per_1k_requests_usd": round(per_req * 1000, 6)}


def estimate_tokens(text):
    """Crude whitespace token estimate for the stub (real models need a tokenizer)."""
    return len(str(text).split()) if str(text).strip() else 0


# --------------------------------------------------------------------------
# HTTP stub server
# --------------------------------------------------------------------------

class _State:
    def __init__(self, max_inflight=32, max_output_tokens=512, simulated_latency_ms=0.0):
        self.max_inflight = int(max_inflight)
        self.max_output_tokens = int(max_output_tokens)
        self.simulated_latency_ms = float(simulated_latency_ms)
        self._sem = threading.BoundedSemaphore(max(1, self.max_inflight))
        self.served = 0
        self.rejected = 0
        self._lock = threading.Lock()

    def try_admit(self):
        return self._sem.acquire(blocking=False)

    def release(self):
        try:
            self._sem.release()
        except ValueError:
            pass


def make_handler(state: _State):
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt, *args):  # keep notebook/test output clean
            pass

        def _send_json(self, code, payload, extra_headers=None):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            for k, v in (extra_headers or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            if self.path.split("?")[0] == "/health":
                self._send_json(200, {"status": "ok"})
            elif self.path.split("?")[0] == "/ready":
                if READY.is_set():
                    self._send_json(200, {"status": "ready"})
                else:
                    self._send_json(503, {"status": "not_ready"})
            else:
                self._send_json(404, {"error": "not_found", "path": self.path})

        def do_POST(self):
            if self.path.split("?")[0] not in ("/v1/echo", "/echo", "/v1/chat/completions"):
                self._send_json(404, {"error": "not_found", "path": self.path})
                return
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length else b"{}"
            try:
                req = json.loads(raw.decode("utf-8") or "{}")
            except (ValueError, UnicodeDecodeError):
                self._send_json(400, {"error": "invalid_json"})
                return
            if not state.try_admit():
                with state._lock:
                    state.rejected += 1
                self._send_json(429, {"error": "bounded_queue_full",
                                      "detail": f"max_inflight={state.max_inflight}"},
                                {"Retry-After": "1"})
                return
            try:
                if state.simulated_latency_ms > 0:
                    time.sleep(state.simulated_latency_ms / 1000.0)
                prompt = str(req.get("prompt") or req.get("input") or "")
                req_max = int(req.get("max_tokens") or state.max_output_tokens)
                max_tokens = max(0, min(req_max, state.max_output_tokens))
                in_tok = estimate_tokens(prompt)
                out_text = " ".join(prompt.split()[:max_tokens]) if prompt else ""
                with state._lock:
                    state.served += 1
                self._send_json(200, {
                    "echo": out_text,
                    "input_tokens_est": in_tok,
                    "output_tokens": estimate_tokens(out_text),
                    "max_tokens_applied": max_tokens,
                    "model": "stub-echo-v0",
                })
            finally:
                state.release()

    return Handler


class _StubServer(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 128  # default backlog (5) would distort the 20-user load test


def make_server(host="127.0.0.1", port=0, max_inflight=32, max_output_tokens=512,
                simulated_latency_ms=0.0):
    """Threading server on an ephemeral port by default (port=0)."""
    state = _State(max_inflight, max_output_tokens, simulated_latency_ms)
    server = _StubServer((host, int(port)), make_handler(state))
    server.stub_state = state  # type: ignore[attr-defined]
    return server


def serve(host="127.0.0.1", port=8000, **kw):
    server = make_server(host=host, port=port, **kw)
    print(f"stub serving on http://{server.server_address[0]}:{server.server_address[1]}"
          "  (/health /ready POST /v1/echo)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Week 25 stub echo server (stdlib only)")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8000)
    ap.add_argument("--max-inflight", type=int, default=32)
    ap.add_argument("--max-output-tokens", type=int, default=512)
    args = ap.parse_args()
    serve(args.host, args.port, max_inflight=args.max_inflight,
          max_output_tokens=args.max_output_tokens)
