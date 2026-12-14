# Week 05 data

- Nothing is committed in this folder. Datasets are generated at runtime by `../01-tensor-dataloader.ipynb` (synthetic variable-length sequences and synthetic regression data, seed 42) and exist only in memory / local run artifacts.
- If you do the marked TODO swap-in (e.g. a torchvision CIFAR-10 subset), the download lands in a local subfolder such as `data/cifar/` on YOUR machine only. Treat downloaded/generated dataset files as gitignored local-only artifacts: the repo `.gitignore` already ignores generated `labs/**/data/*.csv|*.parquet`, and downloaded archives/binaries must likewise never be committed -- delete or regenerate them anytime.
- Record in `../reports/week-05.md` which source you used (synthetic vs downloaded) and the seed/generator settings.
