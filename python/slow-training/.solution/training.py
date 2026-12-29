"""One epoch of training, and the accuracy on held-out customers."""

import torch


def as_tensors(rows, labels, device):
    """One conversion for the whole set, straight onto the device: no Python loop per batch."""
    points = torch.tensor(rows, dtype=torch.float32, device=device)
    targets = torch.tensor(labels, device=device)

    return points, targets


def train_epoch(model, optimizer, rows, labels, device, batch_size=256, seed=0) -> float:
    """Trains on every row once and returns the mean loss."""
    model.train()
    points, targets = as_tensors(rows, labels, device)

    generator = torch.Generator(device=device).manual_seed(seed)
    order = torch.randperm(len(points), device=device, generator=generator)

    # The running total stays on the device: reading it every step would make the CPU wait for the GPU.
    total = torch.zeros((), device=device)
    steps = 0

    for start in range(0, len(order), batch_size):
        picked = order[start : start + batch_size]

        optimizer.zero_grad(set_to_none=True)
        loss = torch.nn.functional.cross_entropy(model(points[picked]), targets[picked])
        loss.backward()
        optimizer.step()

        total += loss.detach()
        steps += 1

    return (total / steps).item()


def evaluate(model, rows, labels, device, batch_size=16384) -> float:
    """The share of customers the model gets right."""
    model.eval()
    points, targets = as_tensors(rows, labels, device)
    correct = torch.zeros((), device=device, dtype=torch.long)

    with torch.inference_mode():
        for start in range(0, len(points), batch_size):
            logits = model(points[start : start + batch_size])
            correct += (logits.argmax(dim=1) == targets[start : start + batch_size]).sum()

    return correct.item() / len(points)
