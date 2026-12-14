# Week 25 Dockerfile SKELETON - do not build during lab scaffolding/validation.
# TODO(learner): pin the base image by digest, swap the CMD for your real
# OpenAI-compatible server (e.g. vLLM) behind the same /health + /ready
# contract, add a non-root USER, resource limits and the pinned model.
# Build/run (your machine only):
#   docker build -t stub-serving:week25 -f Dockerfile .
#   docker run --rm -p 8000:8000 stub-serving:week25

FROM python:3.12-slim

# TODO: pin model/runtime versions here (no floating "latest" anywhere).
# TODO: apt/pip installs for a real runtime belong behind pinned versions.

WORKDIR /app

# Copy the stub only (no secrets, no .env, no cloud credentials in the image).
COPY app_stub.py /app/app_stub.py

# TODO: create and switch to a non-root user before CMD.
# USER appuser

EXPOSE 8000

# TODO: HEALTHCHECK against /ready once a real server replaces the stub.
# HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/ready')"

# Skeleton CMD: runs the stdlib stub echo server (NOT a model server).
# TODO(real serving): replace with your pinned OpenAI-compatible server, e.g.
#   CMD ["python", "-m", "vllm.entrypoints.openai.api_server", "--model", "<PINNED_MODEL>", "--port", "8000"]
CMD ["python", "/app/app_stub.py", "--host", "0.0.0.0", "--port", "8000"]
