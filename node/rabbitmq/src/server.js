import { app } from './app.js';
import { startWorker } from './worker.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

await startWorker();

app.listen(port, host, () => {
    console.log(`Listening on http://${host}:${port}`);
});
