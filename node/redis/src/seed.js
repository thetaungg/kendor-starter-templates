// Run by the install: creates the index and adds three books. Grades run it again on an empty Redis.
import { BOOK_PREFIX, ensureBookIndex, redis } from './redis.js';

const BOOKS = [
    { id: 'dune', title: 'Dune', author: 'Frank Herbert', year: 1965, tags: ['scifi', 'classic'] },
    { id: 'neuromancer', title: 'Neuromancer', author: 'William Gibson', year: 1984, tags: ['scifi', 'cyberpunk'] },
    { id: 'emma', title: 'Emma', author: 'Jane Austen', year: 1815, tags: ['classic', 'romance'] },
];

await ensureBookIndex();

for (const book of BOOKS) {
    await redis.json.set(`${BOOK_PREFIX}${book.id}`, '$', book);
}

console.log(`Seeded ${BOOKS.length} books`);
await redis.quit();
