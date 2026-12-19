"""Times similarity.top_k on this sandbox's CPU and on a Modal GPU.

    python gpu.py                      # default sizes
    python gpu.py --queries 20000 --corpus 200000

Needs MODAL_TOKEN_ID and MODAL_TOKEN_SECRET in .env (see .env.example). Without them it runs the CPU
part only.
"""

import argparse
import os
import time
from pathlib import Path


def load_env(path: Path) -> None:
    """Puts KEY=value lines from .env into the environment, without overriding what's already set."""
    if not path.exists():
        return

    for line in path.read_text().splitlines():
        line = line.strip()

        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


# Modal reads its token from the environment when it's imported, so .env has to be loaded first.
load_env(Path(__file__).with_name(".env"))

import modal  # noqa: E402
import torch  # noqa: E402

from similarity import top_k  # noqa: E402

app = modal.App("kendor-gpu-challenge")

image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install("torch==2.15.0")
    .add_local_python_source("similarity")
)


def random_data(n_queries: int, n_corpus: int, dim: int, device: str):
    generator = torch.Generator(device=device).manual_seed(0)
    queries = torch.randn(n_queries, dim, device=device, generator=generator)
    corpus = torch.randn(n_corpus, dim, device=device, generator=generator)

    return queries, corpus


@app.function(gpu="T4", image=image, timeout=600)
def run_on_gpu(n_queries: int, n_corpus: int, dim: int, k: int) -> dict:
    queries, corpus = random_data(n_queries, n_corpus, dim, "cuda")

    # The first call pays for CUDA start-up, so it isn't timed.
    top_k(queries[:10], corpus, k)
    torch.cuda.synchronize()

    start = time.perf_counter()
    top_k(queries, corpus, k)
    torch.cuda.synchronize()

    return {"device": torch.cuda.get_device_name(0), "seconds": time.perf_counter() - start}


def run_on_cpu(n_queries: int, n_corpus: int, dim: int, k: int) -> float:
    queries, corpus = random_data(n_queries, n_corpus, dim, "cpu")

    start = time.perf_counter()
    top_k(queries, corpus, k)

    return time.perf_counter() - start


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--queries", type=int, default=5000)
    parser.add_argument("--corpus", type=int, default=50000)
    parser.add_argument("--dim", type=int, default=256)
    parser.add_argument("--k", type=int, default=10)
    args = parser.parse_args()

    sizes = (args.queries, args.corpus, args.dim, args.k)
    print(f"{args.queries} queries × {args.corpus} rows, {args.dim} dimensions, top {args.k}")
    print(f"CPU (this sandbox): {run_on_cpu(*sizes):.2f}s")

    if not os.environ.get("MODAL_TOKEN_ID"):
        print("GPU: skipped, no MODAL_TOKEN_ID in .env (see .env.example)")
        return

    try:
        with modal.enable_output(), app.run():
            result = run_on_gpu.remote(*sizes)
    except modal.exception.AuthError:
        print("GPU: Modal rejected the token in .env; check MODAL_TOKEN_ID and MODAL_TOKEN_SECRET")
        return

    print(f"GPU ({result['device']} on Modal): {result['seconds']:.2f}s")


if __name__ == "__main__":
    main()
