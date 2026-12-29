"""Turns texts into vectors with the encoder."""

import torch

from model import load_encoder
from tokenizer import tokenize


class Embedder:
    def __init__(self, device: torch.device):
        self.device = device
        self.encoder = load_encoder(device)

    def embed_one(self, text: str) -> list[float]:
        ids = torch.tensor([tokenize(text)], device=self.device)
        padding = torch.zeros_like(ids, dtype=torch.bool)
        vector = self.encoder(ids, padding)[0]

        return [value.item() for value in vector]

    def embed(self, texts: list[str]) -> list[list[float]]:
        """One vector per text, in the same order."""
        vectors = []

        for text in texts:
            vectors.append(self.embed_one(text))

        return vectors
