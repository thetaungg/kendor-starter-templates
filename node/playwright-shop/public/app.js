const app = document.getElementById('app');
const badge = document.querySelector('.badge');
const BUILD = document.body.dataset.build;

function money(cents) {
    return `$${(cents / 100).toFixed(2)}`;
}

async function api(path, options = {}) {
    const response = await fetch(path, {
        ...options,
        headers: { 'content-type': 'application/json' },
        body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error ?? 'Something went wrong');
    }

    return data;
}

function countItems(cart) {
    let count = 0;

    for (const item of cart.items) {
        count += item.quantity;
    }

    return count;
}

function showCount(cart) {
    badge.textContent = String(countItems(cart));
}

async function renderCatalog() {
    const products = await api('/api/products');

    app.innerHTML = '<h1>Gear for long days outside</h1><div class="grid"></div>';
    const grid = app.querySelector('.grid');

    for (const product of products) {
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
            <h2>${product.name}</h2>
            <p>${money(product.price)}</p>
            <button class="add-${BUILD}" type="button">Add to cart</button>
        `;

        const button = card.querySelector('button');

        button.addEventListener('click', async () => {
            button.disabled = true;
            button.textContent = 'Adding…';

            const cart = await api('/api/cart', { method: 'POST', body: { productId: product.id } });

            showCount(cart);
            button.disabled = false;
            button.textContent = 'Add to cart';
        });

        grid.append(card);
    }
}

function renderSummary(cart) {
    let rows = `<div><span>Subtotal</span><span>${money(cart.subtotal)}</span></div>`;

    if (cart.discount > 0) {
        rows += `<div><span>Discount</span><span>−${money(cart.discount)}</span></div>`;
    }

    rows += `<div><span>Shipping</span><span>${cart.shipping === 0 ? 'Free' : money(cart.shipping)}</span></div>`;
    rows += `<div class="total"><span>Total</span><span data-total>${money(cart.total)}</span></div>`;

    return `<section class="summary" aria-label="Order summary">${rows}</section>`;
}

async function renderCart(message = '') {
    const cart = await api('/api/cart');

    showCount(cart);

    if (cart.items.length === 0) {
        app.innerHTML = '<h1>Your cart</h1><p>Your cart is empty.</p><a href="/">Keep shopping</a>';
        return;
    }

    let rows = '';

    for (const item of cart.items) {
        rows += `
            <tr data-id="${item.id}">
                <td>${item.name}</td>
                <td><input aria-label="Quantity for ${item.name}" type="number" min="1" max="10" value="${item.quantity}" /></td>
                <td>${money(item.price * item.quantity)}</td>
                <td><button class="quiet" type="button">Remove</button></td>
            </tr>`;
    }

    app.innerHTML = `
        <h1>Your cart</h1>
        <table><tbody>${rows}</tbody></table>
        <form class="coupon">
            <label>Coupon code<br /><input name="code" /></label>
            <button type="submit">Apply</button>
        </form>
        <p class="message" role="status">${message}</p>
        ${renderSummary(cart)}
        <p><button type="button" id="place">Place order</button></p>
    `;

    for (const row of app.querySelectorAll('tr[data-id]')) {
        const id = row.dataset.id;

        row.querySelector('input').addEventListener('change', async event => {
            await api(`/api/cart/${id}`, { method: 'PATCH', body: { quantity: Number(event.target.value) } });
            renderCart();
        });

        row.querySelector('button').addEventListener('click', async () => {
            await api(`/api/cart/${id}`, { method: 'DELETE' });
            renderCart();
        });
    }

    app.querySelector('.coupon').addEventListener('submit', async event => {
        event.preventDefault();
        const code = new FormData(event.target).get('code');

        try {
            await api('/api/cart/coupon', { method: 'POST', body: { code } });
            renderCart(`Coupon ${String(code).toUpperCase()} applied`);
        } catch (error) {
            renderCart(`<span class="error">${error.message}</span>`);
        }
    });

    app.querySelector('#place').addEventListener('click', async () => {
        const order = await api('/api/checkout', { method: 'POST', body: {} });

        history.pushState({}, '', `/orders/${order.id}`);
        route();
    });
}

async function renderOrder(id) {
    const order = await api(`/api/orders/${id}`);

    badge.textContent = '0';
    app.innerHTML = `
        <h1>Thanks! Order ${order.id}</h1>
        <p>You paid <strong data-paid>${money(order.total)}</strong>.</p>
        ${renderSummary(order)}
        <a href="/">Back to the shop</a>
    `;
}

function route() {
    const path = location.pathname;

    if (path === '/cart') {
        renderCart();
        return;
    }

    if (path.startsWith('/orders/')) {
        renderOrder(path.slice('/orders/'.length));
        return;
    }

    renderCatalog();
}

window.addEventListener('popstate', route);

api('/api/cart').then(showCount);
route();
