import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import pg from 'pg';
import { toSql } from 'pgvector';

const DOCS_DIR = path.join(import.meta.dirname, '..', 'docs');
const EMBEDDING_MODEL = 'text-embedding-3-small';
const ANSWER_MODEL = 'claude-haiku-5-5';

// The tests set their own table, so their rows never mix with yours.
export const TABLE = process.env.CHUNKS_TABLE ?? 'chunks';

const SYSTEM_PROMPT =
    'You answer customer questions for Northwind Bikes using only the context you are given. ' +
    'Cite each fact with its source in square brackets, like [returns.md]. ' +
    "If the context doesn't contain the answer, say you don't know.";

export type Chunk = { source: string; position: number; content: string };
export type Found = { source: string; content: string; distance: number };
export type Embed = (texts: string[]) => Promise<number[][]>;
export type Answer = (question: string, chunks: Found[]) => Promise<string>;

// DATABASE_URL points at the Postgres running in this sandbox.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

/** One chunk per paragraph, headings left out. */
export function splitDocs(): Chunk[] {
    const chunks: Chunk[] = [];

    for (const name of readdirSync(DOCS_DIR).sort()) {
        if (!name.endsWith('.md')) continue;

        const text = readFileSync(path.join(DOCS_DIR, name), 'utf8');
        let position = 0;

        for (const paragraph of text.split('\n\n')) {
            const content = paragraph.split(/\s+/).join(' ').trim();

            if (!content || content.startsWith('#')) continue;

            chunks.push({ source: name, position, content });
            position += 1;
        }
    }

    return chunks;
}

export const embed: Embed = async texts => {
    // The client reads OPENAI_BASE_URL and OPENAI_API_KEY, which Kendor sets.
    const response = await new OpenAI().embeddings.create({ model: EMBEDDING_MODEL, input: texts });

    const vectors: number[][] = [];

    for (const item of response.data) {
        vectors.push(item.embedding);
    }

    return vectors;
};

export const answer: Answer = async (question, chunks) => {
    let context = '';

    for (const chunk of chunks) {
        context += `[${chunk.source}]\n${chunk.content}\n\n`;
    }

    // The client reads ANTHROPIC_BASE_URL and ANTHROPIC_API_KEY, which Kendor sets.
    const message = await new Anthropic().messages.create({
        model: ANSWER_MODEL,
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: `Context:\n\n${context}Question: ${question}` }],
    });

    let text = '';

    for (const block of message.content) {
        if (block.type === 'text') {
            text += block.text;
        }
    }

    return text;
};

// Table names can't be query parameters, so they're quoted here.
function quoted(table: string): string {
    return `"${table.replaceAll('"', '""')}"`;
}

export async function createTable(table: string): Promise<void> {
    await pool.query(`CREATE TABLE IF NOT EXISTS ${quoted(table)} (LIKE chunks INCLUDING ALL)`);
}

export async function dropTable(table: string): Promise<void> {
    await pool.query(`DROP TABLE IF EXISTS ${quoted(table)}`);
}

export async function indexedKeys(table: string): Promise<Set<string>> {
    const result = await pool.query(`SELECT source, position FROM ${quoted(table)}`);

    const keys = new Set<string>();

    for (const row of result.rows) {
        keys.add(`${row.source}#${row.position}`);
    }

    return keys;
}

export async function addChunks(table: string, chunks: Chunk[], vectors: number[][]): Promise<void> {
    const sql = `INSERT INTO ${quoted(table)} (source, position, content, embedding) VALUES ($1, $2, $3, $4)`;

    for (let i = 0; i < chunks.length; i += 1) {
        const chunk = chunks[i];

        await pool.query(sql, [chunk.source, chunk.position, chunk.content, toSql(vectors[i])]);
    }
}

/** The closest chunks by cosine distance (`<=>`), nearest first. */
export async function search(table: string, vector: number[], limit: number): Promise<Found[]> {
    const result = await pool.query(
        `SELECT source, content, embedding <=> $1 AS distance FROM ${quoted(table)} ORDER BY distance LIMIT $2`,
        [toSql(vector), limit],
    );

    const found: Found[] = [];

    for (const row of result.rows) {
        found.push({ source: row.source, content: row.content, distance: Number(row.distance) });
    }

    return found;
}
