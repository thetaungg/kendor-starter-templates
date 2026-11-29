import { addChunks, type Chunk, type Embed, indexedKeys, splitDocs } from './rag.ts';

/** Embeds the paragraphs in docs/ that aren't in the database yet. */
export async function indexDocs(table: string, embedTexts: Embed): Promise<number> {
    const done = await indexedKeys(table);

    const missing: Chunk[] = [];

    for (const chunk of splitDocs()) {
        if (!done.has(`${chunk.source}#${chunk.position}`)) {
            missing.push(chunk);
        }
    }

    if (missing.length === 0) return 0;

    const texts: string[] = [];

    for (const chunk of missing) {
        texts.push(chunk.content);
    }

    await addChunks(table, missing, await embedTexts(texts));

    return missing.length;
}
