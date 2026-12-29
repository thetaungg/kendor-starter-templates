"""Tests for training.py (pytest -> TAP via `pytest --tap-stream`). They run on the CPU, so they pass with or
without a GPU. They check results, not speed: bench.py is for speed."""

import torch

from data import make_customers
from model import ChurnModel
from training import evaluate, train_epoch

CPU = torch.device("cpu")


def brute_force_accuracy(model, rows, labels):
    correct = 0

    with torch.no_grad():
        for row, label in zip(rows, labels):
            logits = model(torch.tensor([row], dtype=next(model.parameters()).dtype))

            if int(logits.argmax()) == label:
                correct += 1

    return correct / len(rows)


def test_evaluate_counts_every_customer_once():
    torch.manual_seed(0)
    model = ChurnModel(hidden=16)
    optimizer = torch.optim.SGD(model.parameters(), lr=0.01)
    rows, labels = make_customers(1000, seed=3)

    train_epoch(model, optimizer, rows, labels, CPU)
    score = evaluate(model, rows, labels, CPU)

    assert abs(score - brute_force_accuracy(model, rows, labels)) < 1e-9


def test_training_learns_who_leaves():
    torch.manual_seed(0)
    model = ChurnModel(hidden=64)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
    rows, labels = make_customers(8000)
    test_rows, test_labels = make_customers(2000, seed=1)

    first = train_epoch(model, optimizer, rows, labels, CPU, seed=1)

    for epoch in range(2, 5):
        last = train_epoch(model, optimizer, rows, labels, CPU, seed=epoch)

    assert isinstance(first, float)
    assert last < first
    assert evaluate(model, test_rows, test_labels, CPU) > 0.85


def test_an_epoch_sees_every_customer():
    seen = []

    class Recorder(ChurnModel):
        def forward(self, x):
            seen.append(x.shape[0])
            return super().forward(x)

    model = Recorder(hidden=8)
    optimizer = torch.optim.SGD(model.parameters(), lr=0.01)
    rows, labels = make_customers(1000)

    train_epoch(model, optimizer, rows, labels, CPU, batch_size=128)

    assert sum(seen) == 1000
