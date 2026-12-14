"""Week 08 starter tests -- Month 02 reproducibility lab.

Run from the repo root:
    python -m pytest labs/month-02/week-08/tests --collect-only
    python -m pytest labs/month-02/week-08/tests -q

Light imports only (pytest + torch). If torch is missing, the whole module is
skipped via importorskip (collection still succeeds); no network, no downloads.

TODO (student): replace TinyMLP below with your Week 06 MLP / Week 07 CNN.
Your notebook code is not importable as-is -- copy the model class here (or
into a small module next to the tests and import it), then remove the xfail
marker on the determinism test and re-check on your own device.
"""

import pytest

torch = pytest.importorskip("torch", reason="torch not installed -- Week 08 tests need PyTorch")
nn = torch.nn

SEED = 42


def set_seed(seed=SEED):
    """Same central-seed habit as the notebooks: python/NumPy in notebook code, torch here."""
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


class TinyMLP(nn.Module):
    """SCAFFOLD stand-in -- replace with your model. (batch, d_in) -> logits (batch, n_classes)."""

    def __init__(self, d_in=8, hidden=16, n_classes=3):
        super().__init__()
        self.fc1 = nn.Linear(d_in, hidden)
        self.fc2 = nn.Linear(hidden, n_classes)

    def forward(self, x):
        return self.fc2(torch.relu(self.fc1(x)))


def test_output_shape():
    """Shape contract: (batch, d_in) in -> (batch, n_classes) logits out (no softmax)."""
    set_seed()
    model = TinyMLP(d_in=8, n_classes=3)
    logits = model(torch.randn(5, 8))
    assert logits.shape == (5, 3)


@pytest.mark.xfail(
    reason="TODO: swap TinyMLP for your notebook model, then remove xfail "
    "and re-check seeded determinism on your device (GPU/cuDNN may need deterministic flags)",
    strict=False,
)
def test_seeded_determinism():
    """Same seed twice -> identical initial logits. Must hold exactly on CPU."""
    x = torch.randn(4, 8)  # one fixed batch, reused for both seeded constructions
    set_seed(SEED)
    logits_a = TinyMLP(d_in=8, n_classes=3)(x)
    set_seed(SEED)
    logits_b = TinyMLP(d_in=8, n_classes=3)(x)
    assert torch.equal(logits_a, logits_b)


class FakeModelProvider:
    """Mocked-provider skeleton: stands in for a hosted/local model service. No network.

    TODO (student): point this at your real provider client (or wrap it with
    unittest.mock.Mock) and assert on the request it WOULD have sent.
    """

    def __init__(self, n_classes=3):
        self.calls = 0
        self.n_classes = n_classes

    def predict_logits(self, x):
        self.calls += 1
        return torch.zeros(x.shape[0], self.n_classes)


def test_mocked_provider_contract():
    """Mocked provider returns (batch, n_classes) logits and records exactly one call."""
    provider = FakeModelProvider(n_classes=3)
    logits = provider.predict_logits(torch.randn(2, 8))
    assert logits.shape == (2, 3)
    assert provider.calls == 1
