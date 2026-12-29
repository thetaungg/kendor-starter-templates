"""Trains the classifier on made-up data and times each epoch.

    python train.py                     # on the GPU when there is one
    python train.py --device cpu        # to compare
    python train.py --samples 500000 --epochs 3
"""

import argparse
import time

import torch
from torch.utils.data import DataLoader, TensorDataset

from device import describe, pick_device
from model import Classifier, accuracy


def make_data(samples: int, features: int, classes: int, seed: int = 0):
    generator = torch.Generator().manual_seed(seed)
    centers = torch.randn(classes, features, generator=generator) * 0.25
    labels = torch.randint(0, classes, (samples,), generator=generator)
    points = centers[labels] + torch.randn(samples, features, generator=generator)

    return points, labels


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    parser.add_argument("--samples", type=int, default=200_000)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--batch-size", type=int, default=1024)
    args = parser.parse_args()

    device = pick_device() if args.device == "auto" else torch.device(args.device)
    print(f"Device: {describe(device)}")

    features, classes = 64, 10
    points, labels = make_data(args.samples, features, classes)
    loader = DataLoader(TensorDataset(points, labels), batch_size=args.batch_size, shuffle=True)

    torch.manual_seed(0)
    model = Classifier(features, classes).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
    loss_fn = torch.nn.CrossEntropyLoss()

    for epoch in range(1, args.epochs + 1):
        started = time.perf_counter()
        model.train()

        for batch, batch_labels in loader:
            batch = batch.to(device, non_blocking=True)
            batch_labels = batch_labels.to(device, non_blocking=True)

            optimizer.zero_grad()
            loss = loss_fn(model(batch), batch_labels)
            loss.backward()
            optimizer.step()

        # The GPU works ahead of Python: wait for it before reading the clock.
        if device.type == "cuda":
            torch.cuda.synchronize()

        seconds = time.perf_counter() - started

        model.eval()
        with torch.inference_mode():
            score = accuracy(model(points.to(device)), labels.to(device))

        print(f"Epoch {epoch}: {seconds:.2f} s, accuracy {score:.3f}")


if __name__ == "__main__":
    main()
