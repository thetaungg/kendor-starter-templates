"""A small text encoder. Its weights come from a fixed seed, so every machine gets the same vectors."""

import torch
from torch import nn

from tokenizer import MAX_TOKENS, PAD, VOCAB

DIM = 256


class Encoder(nn.Module):
    def __init__(self):
        super().__init__()

        self.tokens = nn.Embedding(VOCAB, DIM, padding_idx=PAD)
        self.positions = nn.Embedding(MAX_TOKENS, DIM)
        layer = nn.TransformerEncoderLayer(DIM, nhead=8, dim_feedforward=1024, batch_first=True)
        self.layers = nn.TransformerEncoder(layer, num_layers=4, enable_nested_tensor=False)

    def forward(self, ids: torch.Tensor, padding: torch.Tensor) -> torch.Tensor:
        """ids and padding are [batch, tokens]; padding is True where there's no token.

        Returns one vector per text: the mean over its real tokens, length 1.
        """
        positions = torch.arange(ids.shape[1], device=ids.device)
        x = self.tokens(ids) + self.positions(positions)
        x = self.layers(x, src_key_padding_mask=padding)

        keep = (~padding).unsqueeze(-1).to(x.dtype)
        pooled = (x * keep).sum(dim=1) / keep.sum(dim=1)

        return nn.functional.normalize(pooled, dim=1)


def load_encoder(device: torch.device) -> Encoder:
    torch.manual_seed(1234)
    encoder = Encoder()
    encoder.eval()

    return encoder.to(device)
