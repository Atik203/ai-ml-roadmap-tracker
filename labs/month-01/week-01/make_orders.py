"""Generate the Week 1 synthetic orders dataset (seed 42).

5,000 orders, 500 customers, timestamps across 12 months.
Run:  python make_orders.py   ->  writes data/orders.csv
Columns: order_id, customer_id, timestamp, amount, status
"""
from pathlib import Path

import numpy as np
import pandas as pd


def generate_orders(n_orders=5000, n_customers=500, seed=42):
    rng = np.random.default_rng(seed)
    start = pd.Timestamp("2025-01-01")
    days = rng.integers(0, 365, size=n_orders)
    timestamps = start + pd.to_timedelta(days, unit="D") + pd.to_timedelta(
        rng.integers(0, 86400, size=n_orders), unit="s"
    )
    return pd.DataFrame(
        {
            "order_id": [f"O{i:05d}" for i in range(n_orders)],
            "customer_id": [f"C{i:03d}" for i in rng.integers(0, n_customers, size=n_orders)],
            "timestamp": np.sort(timestamps),
            "amount": np.round(rng.lognormal(mean=3.4, sigma=0.7, size=n_orders), 2),
            "status": rng.choice(["paid", "pending", "refunded"], size=n_orders, p=[0.85, 0.10, 0.05]),
        }
    )


if __name__ == "__main__":
    out = Path(__file__).parent / "data" / "orders.csv"
    out.parent.mkdir(parents=True, exist_ok=True)
    df = generate_orders()
    df.to_csv(out, index=False)
    print(df.shape)
    print(df.head())
