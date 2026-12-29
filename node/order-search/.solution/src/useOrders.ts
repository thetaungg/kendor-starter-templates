import { useEffect, useState } from 'react';

import { fetchOrders, type Filters, type OrdersResult } from './api';

const TYPING_PAUSE_MS = 250;

/** Loads the orders for the filters. The last list stays on screen, marked as loading, until the next one. */
export function useOrders({ q, status, page }: Filters) {
    const [result, setResult] = useState<OrdersResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        // Aborted as soon as the filters change, so an older answer can't arrive after a newer one.
        const controller = new AbortController();

        const load = async () => {
            try {
                const next = await fetchOrders({ q, status, page }, controller.signal);

                if (controller.signal.aborted) return;

                setResult(next);
                setLoading(false);
            } catch {
                if (controller.signal.aborted) return;

                setFailed(true);
                setLoading(false);
            }
        };

        setLoading(true);
        setFailed(false);

        const timer = setTimeout(load, TYPING_PAUSE_MS);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [q, status, page, attempt]);

    return { result, loading, failed, retry: () => setAttempt(attempt + 1) };
}
