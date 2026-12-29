"""Words to ids by hashing: no vocabulary file to download."""

import re
import zlib

VOCAB = 32_000
PAD = 0
MAX_TOKENS = 128


def tokenize(text: str) -> list[int]:
    words = re.findall(r"\w+", text.lower())[:MAX_TOKENS]
    ids = []

    for word in words:
        ids.append(1 + zlib.crc32(word.encode()) % (VOCAB - 1))

    if not ids:
        return [1]

    return ids
