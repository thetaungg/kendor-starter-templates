import { useState } from 'react';

import type { Order } from './api';
import { useFilters } from './useFilters';
import { useOrders } from './useOrders';

/** What a screen reader hears, and everyone sees next to the filters. */
function summary(loading: boolean, failed: boolean, total: number | undefined): string {
    if (loading) return 'Loading…';
    if (failed || total === undefined) return '';
    if (total === 1) return '1 order';

    return `${total} orders`;
}

export function OrdersPage() {
    const [filters, setFilters] = useFilters();
    const { result, loading, failed, retry } = useOrders(filters);
    const [opened, setOpened] = useState<Order | null>(null);

    const { q, status, page } = filters;
    const orders = result?.orders ?? [];
    const lastPage = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : page;

    return (
        <main>
            <h1>Orders</h1>

            <div className="filters">
                <label className="search">
                    Search orders
                    <input
                        type="search"
                        placeholder="Order, customer or product"
                        value={q}
                        onChange={e => setFilters({ q: e.target.value, status, page: 1 })}
                    />
                </label>
                <label>
                    Status
                    <select value={status} onChange={e => setFilters({ q, status: e.target.value, page: 1 })}>
                        <option value="">Any status</option>
                        <option value="open">Open</option>
                        <option value="sent">Sent</option>
                        <option value="returned">Returned</option>
                    </select>
                </label>
                <span className="total" role="status">
                    {summary(loading, failed, result?.total)}
                </span>
            </div>

            {failed ? (
                <div className="message" role="alert">
                    <p>We couldn't load the orders.</p>
                    <button onClick={retry}>Try again</button>
                </div>
            ) : null}

            {!failed && !loading && orders.length === 0 ? (
                <p className="message">No orders match this search.</p>
            ) : null}

            <div className="columns">
                {!failed && orders.length > 0 ? (
                    <ul className="list" aria-busy={loading}>
                        {orders.map(order => (
                            <li key={order.id}>
                                <button className="order" onClick={() => setOpened(order)}>
                                    <strong>{order.id}</strong>
                                    <span>{order.customer}</span>
                                    <span>{order.product}</span>
                                    <span className={`status ${order.status}`}>{order.status}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : null}

                {opened ? (
                    <aside aria-labelledby="opened-order">
                        <h2 id="opened-order">Order {opened.id}</h2>
                        <p>{opened.customer}</p>
                        <p>{opened.product}</p>
                        <p>€{(opened.totalCents / 100).toFixed(2)}</p>
                        <button className="close" aria-label="Close order" onClick={() => setOpened(null)}>
                            ×
                        </button>
                    </aside>
                ) : null}
            </div>

            <nav className="pages" aria-label="Pages">
                <button disabled={page === 1} onClick={() => setFilters({ ...filters, page: page - 1 })}>
                    Previous
                </button>
                <span>
                    Page {page} of {lastPage}
                </span>
                <button
                    disabled={page >= lastPage}
                    onClick={() => setFilters({ ...filters, page: page + 1 })}>
                    Next
                </button>
            </nav>
        </main>
    );
}
