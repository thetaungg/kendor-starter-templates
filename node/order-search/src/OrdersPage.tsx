import { useEffect, useState } from 'react';

import { fetchOrders, type Order } from './api';

export function OrdersPage() {
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [orders, setOrders] = useState<Order[]>([]);
    const [total, setTotal] = useState(0);
    const [opened, setOpened] = useState<Order | null>(null);

    useEffect(() => {
        fetchOrders(q, status, page).then(result => {
            setOrders(result.orders);
            setTotal(result.total);
        });
    }, [q, status, page]);

    return (
        <main>
            <h1>Orders</h1>

            <div className="filters">
                <input placeholder="Search orders" value={q} onChange={e => setQ(e.target.value)} />
                <select value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="">Any status</option>
                    <option value="open">Open</option>
                    <option value="sent">Sent</option>
                    <option value="returned">Returned</option>
                </select>
                <span className="total">{total} orders</span>
            </div>

            <div className="columns">
                <div className="list">
                    {orders.map((order, index) => (
                        <div key={index} className="order" onClick={() => setOpened(order)}>
                            <strong>{order.id}</strong>
                            <span>{order.customer}</span>
                            <span>{order.product}</span>
                            <span className={`status ${order.status}`}>{order.status}</span>
                        </div>
                    ))}
                </div>

                {opened ? (
                    <aside>
                        <h2>Order {opened.id}</h2>
                        <p>{opened.customer}</p>
                        <p>{opened.product}</p>
                        <p>€{(opened.totalCents / 100).toFixed(2)}</p>
                        <span className="close" onClick={() => setOpened(null)}>
                            ×
                        </span>
                    </aside>
                ) : null}
            </div>

            <div className="pages">
                <button disabled={page === 1} onClick={() => setPage(page - 1)}>
                    Previous
                </button>
                <span>Page {page}</span>
                <button onClick={() => setPage(page + 1)}>Next</button>
            </div>
        </main>
    );
}
