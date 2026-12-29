"""Sends support articles to the running API the way the indexer does and reports texts per second.

    python load_test.py                       # 2,000 texts, 64 per request, 4 at once
    python load_test.py --texts 10000 --concurrency 16
"""

import argparse
import random
import time
from concurrent.futures import ThreadPoolExecutor

import httpx

WORDS = (
    "refund invoice password reset login account billing card payment shipping order delivery "
    "tracking return exchange subscription cancel upgrade plan team invite email notification "
    "export report error timeout sync mobile app desktop browser cache settings profile security"
).split()


def make_article(rng: random.Random) -> str:
    length = rng.randint(5, 120)

    return " ".join(rng.choice(WORDS) for _ in range(length))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:8000/embed")
    parser.add_argument("--texts", type=int, default=2000)
    parser.add_argument("--batch", type=int, default=64)
    parser.add_argument("--concurrency", type=int, default=4)
    args = parser.parse_args()

    rng = random.Random(7)
    articles = [make_article(rng) for _ in range(args.texts)]
    requests = [articles[i : i + args.batch] for i in range(0, len(articles), args.batch)]

    def send(texts):
        response = httpx.post(args.url, json={"texts": texts}, timeout=300)
        response.raise_for_status()

        return response.json()["ms"]

    started = time.perf_counter()

    with ThreadPoolExecutor(args.concurrency) as pool:
        server_ms = list(pool.map(send, requests))

    seconds = time.perf_counter() - started
    server_ms.sort()

    print(f"{args.texts} texts in {seconds:.1f} s: {args.texts / seconds:.0f} texts a second")
    print(f"Server time per request: median {server_ms[len(server_ms) // 2]:.0f} ms, worst {server_ms[-1]:.0f} ms")


if __name__ == "__main__":
    main()
