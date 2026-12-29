"""Tests for embedder.py (pytest -> TAP via `pytest --tap-stream`). They run on the CPU, so they pass with or
without a GPU. A faster embedder must return the same vectors as one text at a time."""

import math

import pytest
import torch

from embedder import Embedder
from model import load_encoder
from tokenizer import tokenize

CPU = torch.device("cpu")
TEXTS = [
    "reset my password",
    "the invoice for march was charged twice and I need a refund for one of them",
    "app",
    "",
    "export the billing report as csv",
]


def reference(text):
    """The vector for one text on its own, with no padding."""
    encoder = load_encoder(CPU)
    ids = torch.tensor([tokenize(text)])

    with torch.no_grad():
        return encoder(ids, torch.zeros_like(ids, dtype=torch.bool))[0].tolist()


@pytest.fixture(scope="module")
def embedder():
    return Embedder(CPU)


def test_one_vector_per_text_in_order(embedder):
    vectors = embedder.embed(TEXTS)

    assert len(vectors) == len(TEXTS)

    for text, vector in zip(TEXTS, vectors):
        assert vector == pytest.approx(reference(text), abs=1e-4)


def test_texts_of_different_lengths_dont_change_each_other(embedder):
    alone = embedder.embed(["app"])[0]
    with_long_text = embedder.embed(["app", " ".join(["word"] * 120)])[0]

    assert with_long_text == pytest.approx(alone, abs=1e-4)


def test_vectors_have_length_one(embedder):
    for vector in embedder.embed(TEXTS):
        assert math.sqrt(sum(value * value for value in vector)) == pytest.approx(1, abs=1e-3)


def test_no_texts_gives_no_vectors(embedder):
    assert embedder.embed([]) == []


def test_returns_plain_floats(embedder):
    vector = embedder.embed(["refund"])[0]

    assert isinstance(vector, list)
    assert isinstance(vector[0], float)
