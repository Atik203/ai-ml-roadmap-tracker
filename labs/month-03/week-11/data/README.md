# Week 11 data

- Nothing dataset-sized is committed in this folder. The default text in `../03-transformer-block.ipynb` is a small built-in sample generated in-notebook at runtime -- no download is needed to run or validate the lab.
- Optional real run: download tiny Shakespeare at runtime (only when you set `allow_download=True` in the notebook) into this folder as `tinyshakespeare.txt`. verified tiny-Shakespeare URL used by the notebooks (HTTP 200 when scaffolded): https://raw.githubusercontent.com/karpathy/char-rnn/master/data/tinyshakespeare/input.txt (1.1 MB). Training input is a contiguous char split of that file (90% train / 10% val by characters).
- Downloaded/generated text is a local-only artifact: treat it as gitignored and never commit it (the repo `.gitignore` ignores generated `labs/**/data/*.csv|*.parquet`; downloaded `.txt` files must likewise never be committed -- re-download anytime). Checkpoints trained on it are likewise local-only.
- Record in `../reports/week-11.md`: source (built-in vs download), character count, vocab size, split point, context length, tokenizer + position scheme.
