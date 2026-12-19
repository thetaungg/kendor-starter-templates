"""Top-k cosine similarity: for each query, the k corpus rows that point the most the same way."""

import torch


def top_k(
    queries: torch.Tensor,
    corpus: torch.Tensor,
    k: int,
    batch_size: int = 4096,
) -> tuple[torch.Tensor, torch.Tensor]:
    """Indices and scores of each query's k most similar corpus rows, best first.

    Runs on whatever device the tensors are on: the CPU in the tests, a GPU in gpu.py.
    """
    if k < 1 or k > corpus.shape[0]:
        raise ValueError(f"k must be between 1 and {corpus.shape[0]}, got {k}")

    queries = torch.nn.functional.normalize(queries, dim=1)
    corpus = torch.nn.functional.normalize(corpus, dim=1)

    all_indices = []
    all_scores = []

    # Batches keep the query × corpus score matrix small enough for GPU memory.
    for start in range(0, queries.shape[0], batch_size):
        batch = queries[start : start + batch_size]
        scores = batch @ corpus.T
        best = torch.topk(scores, k, dim=1)

        all_indices.append(best.indices)
        all_scores.append(best.values)

    return torch.cat(all_indices), torch.cat(all_scores)
