"""Tests for the classifier (pytest -> TAP via `pytest --tap-stream`). They run on the CPU, so they pass
with or without a GPU."""

import torch

from model import Classifier, accuracy
from train import make_data


def test_gives_one_score_per_class():
    model = Classifier(features=8, classes=3)

    assert model(torch.zeros(5, 8)).shape == (5, 3)


def test_accuracy_counts_the_right_answers():
    logits = torch.tensor([[2.0, 0.0], [0.0, 2.0], [2.0, 0.0]])
    labels = torch.tensor([0, 1, 1])

    assert abs(accuracy(logits, labels) - 2 / 3) < 1e-6


def test_learns_the_made_up_data():
    torch.manual_seed(0)
    points, labels = make_data(samples=2000, features=8, classes=3, spread=3.0)
    model = Classifier(features=8, classes=3, hidden=32)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-2)

    for _ in range(100):
        optimizer.zero_grad()
        loss = torch.nn.functional.cross_entropy(model(points), labels)
        loss.backward()
        optimizer.step()

    assert accuracy(model(points), labels) > 0.9
