"""Times training and evaluation, and prints the accuracy at the end.

    python bench.py                  # on the GPU when there is one
    python bench.py --device cpu
"""

import argparse
import time

import torch

from data import make_customers
from device import describe, pick_device
from model import ChurnModel
from training import evaluate, train_epoch


def timed(device, run):
    started = time.perf_counter()
    result = run()

    # The GPU works ahead of Python: wait for it before reading the clock.
    if device.type == "cuda":
        torch.cuda.synchronize()

    return result, time.perf_counter() - started


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    parser.add_argument("--customers", type=int, default=200_000)
    parser.add_argument("--epochs", type=int, default=2)
    args = parser.parse_args()

    device = pick_device() if args.device == "auto" else torch.device(args.device)
    print(f"Device: {describe(device)}")

    rows, labels = make_customers(args.customers)
    test_rows, test_labels = make_customers(20_000, seed=1)

    torch.manual_seed(0)
    model = ChurnModel().to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)

    for epoch in range(1, args.epochs + 1):
        loss, seconds = timed(
            device, lambda: train_epoch(model, optimizer, rows, labels, device, seed=epoch)
        )
        print(f"Epoch {epoch}: loss {loss:.4f}, {seconds:.2f} s")

    score, seconds = timed(device, lambda: evaluate(model, test_rows, test_labels, device))
    print(f"Accuracy on new customers: {score:.3f} ({seconds:.2f} s)")


if __name__ == "__main__":
    main()
