"""A small classifier: two hidden layers over a feature vector."""

import torch
from torch import nn


class Classifier(nn.Module):
    def __init__(self, features: int, classes: int, hidden: int = 256):
        super().__init__()

        self.layers = nn.Sequential(
            nn.Linear(features, hidden),
            nn.ReLU(),
            nn.Linear(hidden, hidden),
            nn.ReLU(),
            nn.Linear(hidden, classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.layers(x)


def accuracy(logits: torch.Tensor, labels: torch.Tensor) -> float:
    predictions = logits.argmax(dim=1)

    return (predictions == labels).float().mean().item()
