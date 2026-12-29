import kendor from '@kendordev/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

import { ordersApi } from './server/api';

// kendor() makes the dev server and hot reload work through the preview.
export default defineConfig({
    plugins: [react(), ordersApi(), kendor()],
    test: { environment: 'jsdom', testTimeout: 10_000 },
});
