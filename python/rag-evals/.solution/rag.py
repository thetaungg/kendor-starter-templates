"""The help bot: find the passages that fit a question, then ask Claude to answer from them."""

import math
import re
from pathlib import Path

from anthropic import Anthropic

DOCS_DIR = Path(__file__).parent / "docs"
MODEL = "claude-haiku-5-5"
PASSAGES = 3

SYSTEM_PROMPT = (
    "You are the help bot of Northwind Bikes. Answer only from the passages you are given, in one or two "
    "sentences, and name the page each fact comes from, like [returns.md]. If the passages don't answer the "
    "question, say you don't know and offer to pass the question to the support team."
)

# Words that say nothing about the subject of a question.
COMMON_WORDS = set(
    "a an and are as at be by can do does for from get have how i if in is it its long me my of on or the "
    "there to we what when where which will with you your".split()
)

# What customers call things, and what the help centre calls them.
SAME_AS = {"send": "return", "ship": "deliver", "shipp": "deliver", "delivery": "deliver", "cost": "euro", "much": "euro"}


def read_page(path: Path) -> tuple[dict, str]:
    """A page's front matter and its text."""
    _, front_matter, text = path.read_text().split("---", 2)
    fields = {}

    for line in front_matter.strip().splitlines():
        name, value = line.split(":", 1)
        fields[name.strip()] = value.strip()

    return fields, text


def load_passages() -> list[dict]:
    """One passage per section of each current page, with its headings, so a rule keeps what it's about."""
    passages = []

    for path in sorted(DOCS_DIR.glob("*.md")):
        fields, text = read_page(path)

        if fields["status"] != "current":
            continue

        for section in text.split("\n## ")[1:]:
            heading, body = section.split("\n", 1)
            passages.append({"source": path.name, "text": f"{fields['title']}: {heading}\n{body.strip()}"})

    return passages


def words(text: str) -> list[str]:
    result = []

    for word in re.findall(r"[a-z0-9]+", text.lower()):
        if word in COMMON_WORDS:
            continue

        for ending in ["ing", "ed", "s"]:
            if word.endswith(ending) and len(word) > len(ending) + 2:
                word = word[: -len(ending)]
                break

        result.append(SAME_AS.get(word, word))

    return result


def search(question: str, limit: int = PASSAGES) -> list[dict]:
    """The passages that fit the question, best first, ranked with BM25: rare words count more, and a long
    passage doesn't win for being long."""
    passages = load_passages()
    texts = []
    pages_with = {}

    for passage in passages:
        text = words(passage["text"])
        texts.append(text)

        for word in set(text):
            pages_with[word] = pages_with.get(word, 0) + 1

    average = sum(len(text) for text in texts) / len(texts)
    found = []

    for passage, text in zip(passages, texts):
        total = 0.0

        for word in set(words(question)):
            times = text.count(word)

            if times == 0:
                continue

            rarity = math.log(1 + (len(texts) - pages_with[word] + 0.5) / (pages_with[word] + 0.5))
            total += rarity * times * 2.5 / (times + 1.5 * (0.25 + 0.75 * len(text) / average))

        if total > 0:
            found.append({**passage, "score": total})

    found.sort(key=lambda passage: passage["score"], reverse=True)

    return found[:limit]


def ask_model(system: str, user: str) -> str:
    # The client reads ANTHROPIC_BASE_URL and ANTHROPIC_API_KEY, which Kendor sets.
    message = Anthropic().messages.create(
        model=MODEL,
        max_tokens=400,
        system=system,
        messages=[{"role": "user", "content": user}],
    )

    text = ""

    for block in message.content:
        if block.type == "text":
            text += block.text

    return text


def answer(question: str, ask=ask_model) -> dict:
    passages = search(question)
    context = ""

    for passage in passages:
        context += f"[{passage['source']}]\n{passage['text']}\n\n"

    reply = ask(SYSTEM_PROMPT, f"Passages:\n\n{context}Question: {question}")

    return {"answer": reply, "passages": passages}
