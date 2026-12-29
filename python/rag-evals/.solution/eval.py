"""Asks the bot every question in evals/cases.jsonl. Prints two numbers, because they fail for different
reasons: how often the right page was found, and how often the answer says the right thing.

A case has the page with the answer (`source`, null when the help centre doesn't cover it), what the answer
must say (`expect`, with `|` between accepted wordings) and what it must never say (`never`).

    python eval.py            # both
    python eval.py --search   # only what's found: no model, no cost
"""

import json
import sys

import rag


def says_one_of(answer: str, wordings: str) -> bool:
    for wording in wordings.split("|"):
        if wording.lower() in answer:
            return True

    return False


def answer_problem(case: dict, answer: str) -> str | None:
    text = answer.lower().replace("’", "'")

    for wordings in case["expect"]:
        if not says_one_of(text, wordings):
            return f"doesn't say '{wordings}'"

    for wording in case["never"]:
        if wording.lower() in text:
            return f"says '{wording}'"

    return None


def main() -> None:
    search_only = "--search" in sys.argv
    with_source = 0
    found_right = 0
    total = 0
    answered_right = 0

    with open("evals/cases.jsonl") as f:
        cases = [json.loads(line) for line in f if line.strip()]

    for case in cases:
        total += 1

        if case["source"]:
            with_source += 1
            sources = [passage["source"] for passage in rag.search(case["question"])]

            if case["source"] in sources:
                found_right += 1
            else:
                print(f"SEARCH  {case['question']}\n        wanted {case['source']}, found {sources}")

        if search_only:
            continue

        result = rag.answer(case["question"])
        problem = answer_problem(case, result["answer"])

        if problem is None:
            answered_right += 1
        else:
            print(f"ANSWER  {case['question']}\n        {problem}: {result['answer']}")

    print(f"\nright page found: {found_right}/{with_source}")

    if not search_only:
        print(f"right answer:     {answered_right}/{total}")


if __name__ == "__main__":
    main()
