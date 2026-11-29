-- pgvector is trusted here, so the app's own role can create it.
CREATE EXTENSION IF NOT EXISTS vector;

-- One row per paragraph of a document in docs/. 1536 = OpenAI text-embedding-3-small.
CREATE TABLE chunks (
    id serial PRIMARY KEY,
    source text NOT NULL,
    position int NOT NULL,
    content text NOT NULL,
    embedding vector(1536) NOT NULL,
    UNIQUE (source, position)
);

CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
