import { serve } from '@hono/node-server';

import { createApp } from './app.ts';

const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? '0.0.0.0';

serve({ fetch: createApp().fetch, port, hostname }, () => {
    console.log(`Listening on http://${hostname}:${port}`);
});
