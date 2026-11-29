"""Embeds the paragraphs in docs/ that aren't in the database yet. The install runs it on every start."""

import sys

from rag import TABLE, add_chunks, connect, embed, indexed_keys, split_docs


def index_docs(conn, table, embed_texts) -> int:
    done = indexed_keys(conn, table)

    missing = []

    for chunk in split_docs():
        if (chunk["source"], chunk["position"]) not in done:
            missing.append(chunk)

    if not missing:
        return 0

    texts = []

    for chunk in missing:
        texts.append(chunk["content"])

    add_chunks(conn, table, missing, embed_texts(texts))

    return len(missing)


def main() -> None:
    with connect() as conn:
        try:
            added = index_docs(conn, TABLE, embed)
        except Exception as error:
            # Without model access (no key, or app calls off) the app still starts; /api/ask won't work yet.
            print(f"Skipped indexing the docs: {error}", file=sys.stderr)
            return

    print(f"Indexed {added} new paragraph(s).")


if __name__ == "__main__":
    main()
