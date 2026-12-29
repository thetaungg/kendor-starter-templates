import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { OrdersPage } from '../src/OrdersPage';
import { fakeApi, order, type Request } from './fake-api';

let requests: Request[];

beforeEach(() => {
    window.history.replaceState(null, '', '/');
    requests = fakeApi();
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

/** The newest request that fits. Waits for it, so a page that waits for the typing to stop is fine. */
async function requestFor(wanted: Partial<Pick<Request, 'q' | 'status' | 'page'>>): Promise<Request> {
    return waitFor(
        () => {
            const found = requests.findLast(request =>
                Object.entries(wanted).every(([name, value]) => request[name as 'q'] === value),
            );

            if (!found) throw new Error(`no request for ${JSON.stringify(wanted)}`);

            return found;
        },
        { timeout: 2000 },
    );
}

/** By name, or by its placeholder until it has one, so only one test fails for the missing name. */
function findSearchBox(): HTMLElement {
    return screen.queryByLabelText(/search orders/i) ?? screen.getByPlaceholderText(/search orders/i);
}

async function openPage(orders = [order('FG-1', 'Clay pot')], total?: number) {
    render(<OrdersPage />);
    (await requestFor({ q: '' })).answer(orders, total);
    await screen.findByText(orders[0].product);
}

test('shows the first orders', async () => {
    await openPage();

    expect(screen.getByText('Clay pot')).toBeTruthy();
});

test('a late answer to an older search never replaces the newer one', async () => {
    await openPage();

    await userEvent.type(findSearchBox(), 'la');
    const older = await requestFor({ q: 'la' });

    await userEvent.type(findSearchBox(), 'ntern');
    const newer = await requestFor({ q: 'lantern' });

    newer.answer([order('FG-2', 'Solar lantern')]);
    await screen.findByText('Solar lantern');

    older.answer([order('FG-3', 'Lawn mower')]);
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(screen.queryByText('Lawn mower')).toBeNull();
    expect(screen.getByText('Solar lantern')).toBeTruthy();
});

test("doesn't ask the API for every letter", async () => {
    await openPage();
    const before = requests.length;

    await userEvent.type(findSearchBox(), 'lantern');
    await requestFor({ q: 'lantern' });

    expect(requests.length - before).toBeLessThanOrEqual(3);
});

test('a new search starts on the first page', async () => {
    await openPage([order('FG-1', 'Clay pot')], 45);

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    (await requestFor({ page: '2' })).answer([order('FG-11', 'Rain barrel')], 45);
    await screen.findByText('Rain barrel');

    await userEvent.type(findSearchBox(), 'pot');

    expect((await requestFor({ q: 'pot' })).page).toBe('1');
});

test('the last page has no next one', async () => {
    await openPage([order('FG-1', 'Clay pot')], 12);

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    (await requestFor({ page: '2' })).answer([order('FG-11', 'Rain barrel')], 12);
    await screen.findByText('Rain barrel');

    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Next' }).disabled).toBe(true);
});

test('says when nothing matches', async () => {
    render(<OrdersPage />);
    (await requestFor({ q: '' })).answer([]);

    expect(await screen.findByText(/no orders/i)).toBeTruthy();
});

test('says when loading failed, and tries again', async () => {
    render(<OrdersPage />);
    (await requestFor({ q: '' })).fail();

    expect(await screen.findByRole('alert')).toBeTruthy();

    const before = requests.length;

    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    await waitFor(() => expect(requests.length).toBeGreaterThan(before));
    requests.at(-1)!.answer([order('FG-1', 'Clay pot')]);

    expect(await screen.findByText('Clay pot')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
});

test('the search box and the filter have names', async () => {
    await openPage();

    expect(screen.getByLabelText(/search orders/i)).toBeTruthy();
    expect(screen.getByRole('combobox', { name: /status/i })).toBeTruthy();
});

test('an order opens with the keyboard', async () => {
    await openPage();

    screen.getByRole('button', { name: /FG-1/ }).focus();
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByRole('heading', { name: /Order FG-1/ })).toBeTruthy();
});

test('the URL keeps the search', async () => {
    await openPage();

    await userEvent.type(findSearchBox(), 'lantern');

    await waitFor(() => expect(new URLSearchParams(window.location.search).get('q')).toBe('lantern'), {
        timeout: 2000,
    });
});

test('a link opens the same search', async () => {
    window.history.replaceState(null, '', '/?q=lantern&status=sent&page=2');
    render(<OrdersPage />);

    const request = await requestFor({ q: 'lantern' });

    expect(request.status).toBe('sent');
    expect(request.page).toBe('2');
});
