# Labs

32 weekly notebooks (`month-01`…`month-08`), each linked from its task card (GitHub view, one-click Colab, `.ipynb` download).

## Running

- **Locally:** run the notebook from its week folder — helper modules are siblings of the notebook.
- **Colab (from GitHub):** run the first bootstrap cell (present in W01, W04, W17, W18, W25–W29, W31; W30 and W32 scan an in-tree clone and run locally) — it clones this repo and cd's into the week folder.

## Dependencies

The default Colab runtime already includes PyTorch, scikit-learn, matplotlib, scipy, pandas and NumPy.
Opt-in only (notebooks guard these and print the install command): `mlflow` (Week 8), `dvc` (Week 8 DVC cell, guarded), `torchvision` (Week 7), `transformers` + `peft` + `datasets` + `accelerate` (Week 19 real LoRA run only — never auto-downloaded), `sentence-transformers` (Weeks 14–15 alternative encoder, guarded), `scipy` + `opentelemetry-sdk` (Week 27, guarded), `vllm` (Week 25 Docker/Colab only).
