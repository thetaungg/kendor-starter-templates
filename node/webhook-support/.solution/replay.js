// node replay.js halden http://localhost:4000/webhooks/parcelry 2026-05-28
// Points a customer at their new address (once they've confirmed it) and queues what they missed.
import { pool } from './src/db.js';
import { replayMissed } from './src/webhooks.js';

const [customer, url, since] = process.argv.slice(2);

await pool.query('UPDATE endpoints SET url = $2 WHERE customer = $1', [customer, url]);
console.log(`Queued ${await replayMissed(customer, since)} deliveries. The running app sends them.`);
await pool.end();
