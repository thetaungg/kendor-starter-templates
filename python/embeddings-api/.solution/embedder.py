"""Turns texts into vectors with the encoder."""

import threading

import torch

from model import load_encoder
from tokenizer import PAD, tokenize

# Texts of similar length share a batch, so little of each batch is padding.
BATCH_SIZE = 128


class Embedder:
    def __init__(self, device: torch.device):
        self.device = device
        self.encoder = load_encoder(device)
        # One request at a time on the GPU: interleaved requests only fight over it.
        self.lock = threading.Lock()

    def embed_batch(self, token_lists: list[list[int]]) -> torch.Tensor:
        longest = max(len(ids) for ids in token_lists)
        ids = torch.full((len(token_lists), longest), PAD, dtype=torch.long)

        for row, tokens in enumerate(token_lists):
            ids[row, : len(tokens)] = torch.tensor(tokens)

        ids = ids.to(self.device, non_blocking=True)
        padding = ids == PAD

        return self.encoder(ids, padding)

    def embed(self, texts: list[str]) -> list[list[float]]:
        """One vector per text, in the same order."""
        if not texts:
            return []

        token_lists = [tokenize(text) for text in texts]
        order = sorted(range(len(texts)), key=lambda i: len(token_lists[i]))
        vectors = [None] * len(texts)

        with self.lock, torch.inference_mode():
            for start in range(0, len(order), BATCH_SIZE):
                picked = order[start : start + BATCH_SIZE]
                batch = self.embed_batch([token_lists[i] for i in picked])

                # One copy back to the CPU per batch, not one per number.
                rows = batch.float().cpu().tolist()

                for position, index in enumerate(picked):
                    vectors[index] = rows[position]

        return vectors
