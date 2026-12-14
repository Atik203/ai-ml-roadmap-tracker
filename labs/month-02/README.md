# Labs — Month 2 (Deep learning & PyTorch foundations)

| Week | Notebook | Theme | Roadmap metric |
|---|---|---|---|
| 05 | `week-05/01-tensor-dataloader.ipynb` | Tensors, broadcasting, matmul timing, map-style Dataset + custom `collate_fn`, autograd vs closed form, data-vs-compute profile | Max abs error vs reference · samples/sec |
| 06 | `week-06/02-mlp-training.ipynb` | Two-layer MLP: NumPy forward/backward vs PyTorch autograd, SGD+Adam at 3 LRs, activation swap + dead units | Test acc/loss · per-layer grad norm |
| 07 | `week-07/03-cnn-transfer.ipynb` | Small CNN, SGD-momentum vs Adam, augmentation/dropout/weight-decay ablations, frozen vs unfrozen pretrained backbone | Val acc · macro-F1 · train-val gap |
| 08 | `week-08/04-reproducibility.ipynb` (+ `week-08/tests/test_training.py`) | Central seed control, checkpoint round-trip, local MLflow logging, DVC dataset versioning notes, pytest pointers | Seed variance · coverage |

Run all notebooks from their week folder (`cd labs/month-02/week-0X`). Seed is 42 throughout. Datasets are generated or downloaded at runtime into each week's local `data/` folder where applicable -- nothing dataset-sized is committed (see the per-week `data/README.md` files where present). Weekly evidence goes in each week's `reports/` folder (`reports/week-0X.md`).
