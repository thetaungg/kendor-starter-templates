// Embeds the docs not stored yet. The install runs it on every start: node src/index-docs.ts
import { indexDocs } from './indexer.ts';
import { embed, pool, TABLE } from './rag.ts';

try {
    const added = await indexDocs(TABLE, embed);

    console.log(`Indexed ${added} new paragraph(s).`);
} catch (error) {
    // Without model access (no key, or app calls off) the app still starts; /api/ask won't work yet.
    console.error(`Skipped indexing the docs: ${(error as Error).message}`);
}

await pool.end();
