"""One epoch of training, and the accuracy on held-out customers."""

import random

import torch


def batches(rows, labels, batch_size, seed):
    order = list(range(len(rows)))
    random.Random(seed).shuffle(order)

    for start in range(0, len(order), batch_size):
        picked = order[start : start + batch_size]
        batch = torch.tensor([rows[i] for i in picked], dtype=torch.float64)
        batch_labels = torch.tensor([labels[i] for i in picked])

        yield batch, batch_labels


def train_epoch(model, optimizer, rows, labels, device, batch_size=256, seed=0) -> float:
    """Trains on every row once and returns the mean loss."""
    model.train()
    model.double()
    losses = []

    for batch, batch_labels in batches(rows, labels, batch_size, seed):
        batch = batch.to(device)
        batch_labels = batch_labels.to(device)

        optimizer.zero_grad()
        loss = torch.nn.functional.cross_entropy(model(batch), batch_labels)
        loss.backward()
        optimizer.step()

        losses.append(loss.item())

    return sum(losses) / len(losses)


def evaluate(model, rows, labels, device) -> float:
    """The share of customers the model gets right."""
    model.eval()
    correct = 0

    for row, label in zip(rows, labels):
        logits = model(torch.tensor([row], dtype=torch.float64).to(device))

        if logits.argmax().item() == label:
            correct += 1

    return correct / len(rows)
