import { useEffect, useState } from 'react';

import type { Filters } from './api';

function readUrl(): Filters {
    const params = new URLSearchParams(window.location.search);
    const page = Number(params.get('page'));

    return {
        q: params.get('q') ?? '',
        status: params.get('status') ?? '',
        page: Number.isInteger(page) && page > 0 ? page : 1,
    };
}

function urlFor(filters: Filters): string {
    const params = new URLSearchParams();

    if (filters.q) params.set('q', filters.q);
    if (filters.status) params.set('status', filters.status);
    if (filters.page > 1) params.set('page', String(filters.page));

    const query = params.toString();

    return query ? `?${query}` : window.location.pathname;
}

/** The search, status and page, kept in the URL so a link opens the same list. */
export function useFilters(): [Filters, (next: Filters) => void] {
    const [filters, setFilters] = useState(readUrl);

    useEffect(() => {
        const goBack = () => setFilters(readUrl());

        window.addEventListener('popstate', goBack);

        return () => window.removeEventListener('popstate', goBack);
    }, []);

    const change = (next: Filters) => {
        // Going to a page can be undone with Back; every few letters of a search shouldn't fill the history.
        if (next.page === filters.page) {
            window.history.replaceState(null, '', urlFor(next));
        } else {
            window.history.pushState(null, '', urlFor(next));
        }

        setFilters(next);
    };

    return [filters, change];
}
