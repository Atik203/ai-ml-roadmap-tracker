# Week 07 data

- Nothing is committed in this folder. The default dataset is generated at runtime by `../03-cnn-transfer.ipynb` (synthetic 3x32x32 images, seed 42) and lives only in memory.
- If you do the marked TODO swap-in (CIFAR-10 subset via torchvision, or a small custom image set), files download/copy into a local subfolder such as `data/cifar/` on YOUR machine only. Treat downloaded/generated dataset files as gitignored local-only artifacts: the repo `.gitignore` already ignores generated `labs/**/data/*.csv|*.parquet`, and downloaded archives/binaries must likewise never be committed -- they can be re-downloaded/regenerated anytime.
- Week 08 versions the dataset actually used with DVC (local remote) and records its hash; `dvc pull`/checkout must reproduce the identical bytes.
