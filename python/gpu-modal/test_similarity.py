"""Tests for similarity.top_k (pytest -> TAP via `pytest --tap-stream`). They run on the CPU, so they
need no GPU and no Modal token."""

import pytest
import torch

from similarity import top_k


def brute_force(queries, corpus, k):
    """One query at a time with plain Python, to check the batched version against."""
    results = []

    for query in queries:
        scores = []

        for index, row in enumerate(corpus):
            cosine = torch.dot(query, row) / (query.norm() * row.norm())
            scores.append((cosine.item(), index))

        scores.sort(reverse=True)
        results.append([index for _, index in scores[:k]])

    return results


def test_finds_the_most_similar_rows():
    corpus = torch.tensor([[1.0, 0.0], [0.0, 1.0], [0.7, 0.7]])
    queries = torch.tensor([[1.0, 0.1]])

    indices, scores = top_k(queries, corpus, 2)

    assert indices.tolist() == [[0, 2]]
    assert scores[0, 0] > scores[0, 1]


def test_ignores_vector_length():
    corpus = torch.tensor([[100.0, 0.0], [0.0, 0.5]])
    queries = torch.tensor([[0.0, 3.0]])

    indices, _ = top_k(queries, corpus, 1)

    assert indices.tolist() == [[1]]


def test_matches_brute_force_across_batches():
    generator = torch.Generator().manual_seed(1)
    queries = torch.randn(23, 8, generator=generator)
    corpus = torch.randn(40, 8, generator=generator)

    indices, _ = top_k(queries, corpus, 5, batch_size=7)

    assert indices.tolist() == brute_force(queries, corpus, 5)


def test_rejects_k_larger_than_the_corpus():
    with pytest.raises(ValueError):
        top_k(torch.ones(1, 2), torch.ones(3, 2), 4)
