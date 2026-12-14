"""Finite-difference gradient checking utilities (Week 04).

relative_error(g_analytic, g_numeric) should be < 1e-6 in float64 for correct gradients.
"""
import numpy as np


def sigmoid(z):
    return np.where(z >= 0, 1 / (1 + np.exp(-z)), np.exp(z) / (1 + np.exp(z)))


def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)


def finite_difference_grad(f, x, eps=1e-5):
    """Numeric gradient of scalar f(x) w.r.t. array x (central differences)."""
    grad = np.zeros_like(x, dtype=np.float64)
    it = np.nditer(x, flags=["multi_index"])
    while not it.finished:
        idx = it.multi_index
        orig = x[idx]
        x[idx] = orig + eps
        f_plus = f(x)
        x[idx] = orig - eps
        f_minus = f(x)
        x[idx] = orig
        grad[idx] = (f_plus - f_minus) / (2 * eps)
        it.iternext()
    return grad


def relative_error(g_analytic, g_numeric):
    denom = np.maximum(1.0, np.abs(g_analytic) + np.abs(g_numeric))
    return float(np.max(np.abs(g_analytic - g_numeric) / denom))
