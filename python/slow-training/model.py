"""The churn model."""

from torch import nn

from data import FEATURES


class ChurnModel(nn.Module):
    def __init__(self, hidden: int = 512):
        super().__init__()

        self.layers = nn.Sequential(
            nn.Linear(FEATURES, hidden),
            nn.ReLU(),
            nn.Linear(hidden, hidden),
            nn.ReLU(),
            nn.Linear(hidden, hidden),
            nn.ReLU(),
            nn.Linear(hidden, 2),
        )

    def forward(self, x):
        return self.layers(x)
