import { app } from './app.js';
import { deliverDue } from './webhooks.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';

app.listen(port, host, () => {
    console.log(`Listening on http://${host}:${port}`);
});

async function work() {
    try {
        await deliverDue();
    } catch (error) {
        console.error(error);
    }

    setTimeout(work, 3000);
}

work();
