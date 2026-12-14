# Labs

32 weekly notebooks (`month-01`…`month-08`), each linked from its task card (GitHub view, one-click Colab, `.ipynb` download).

## Running

- **Locally:** run the notebook from its week folder — helper modules are siblings of the notebook.
- **Colab (from GitHub):** run the first bootstrap cell — it clones this repo and cd's into the week folder.

## Dependencies

The default Colab runtime already includes PyTorch, scikit-learn, matplotlib, scipy, pandas and NumPy.
Opt-in only (notebooks guard these and print the install command): `mlflow` (Month 2 · Week 8), `transformers` + `peft` + `datasets` + `accelerate` (Month 5 · Week 19 real LoRA run only — never auto-downloaded).
