"""Made-up customer data: 40 numbers per customer, and whether they left (1) or stayed (0)."""

import torch

FEATURES = 40


def make_customers(count: int, seed: int = 0) -> tuple[list[list[float]], list[int]]:
    """Rows as plain Python lists, the way the export script writes them. Every seed follows the same rule."""
    rule = torch.randn(FEATURES, generator=torch.Generator().manual_seed(42))
    generator = torch.Generator().manual_seed(seed)
    points = torch.randn(count, FEATURES, generator=generator)
    noise = torch.randn(count, generator=generator) * 0.2
    labels = ((points @ rule) / FEATURES**0.5 + noise > 0).long()

    return points.tolist(), labels.tolist()
