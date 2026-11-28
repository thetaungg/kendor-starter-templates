"""Gives the tests an index of their own, filled with the same five articles, and removes it after."""

import os
import uuid

os.environ["ARTICLES_INDEX"] = f"articles-test-{uuid.uuid4().hex}"

import pytest  # noqa: E402

from search import INDEX, add_articles, create_index, es  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def articles_index():
    create_index(INDEX)
    add_articles(INDEX)
    yield
    es.indices.delete(index=INDEX)
