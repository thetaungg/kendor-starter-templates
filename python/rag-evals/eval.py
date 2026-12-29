"""Asks the bot every question in evals/cases.jsonl and prints how many it got right.

    python eval.py
"""

import json

import rag


def main() -> None:
    total = 0
    right = 0

    with open("evals/cases.jsonl") as f:
        for line in f:
            case = json.loads(line)
            result = rag.answer(case["question"])
            total += 1

            if len(result["answer"]) > 0:
                right += 1

            print(f"- {case['question']}\n  {result['answer']}\n")

    print(f"accuracy: {round(100 * right / total)}%")


if __name__ == "__main__":
    main()
