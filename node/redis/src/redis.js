import { createClient, SCHEMA_FIELD_TYPE } from 'redis';

export const BOOK_PREFIX = 'book:';
export const BOOK_INDEX = 'idx:books';

// REDIS_URL points at the Redis 8 running in this sandbox.
export const redis = await createClient({ url: process.env.REDIS_URL }).connect();

/** Creates the search index over every `book:*` JSON document, unless it exists already. */
export async function ensureBookIndex() {
    const indexes = await redis.ft._list();

    if (indexes.includes(BOOK_INDEX)) {
        return;
    }

    await redis.ft.create(
        BOOK_INDEX,
        {
            '$.title': { type: SCHEMA_FIELD_TYPE.TEXT, AS: 'title' },
            '$.author': { type: SCHEMA_FIELD_TYPE.TEXT, AS: 'author' },
            '$.year': { type: SCHEMA_FIELD_TYPE.NUMERIC, AS: 'year', SORTABLE: true },
            '$.tags[*]': { type: SCHEMA_FIELD_TYPE.TAG, AS: 'tags' },
        },
        { ON: 'JSON', PREFIX: BOOK_PREFIX },
    );
}
