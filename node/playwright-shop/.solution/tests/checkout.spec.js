import { expect, test } from '@playwright/test';

import { addToCart, setQuantity } from './shop.js';

async function placeOrder(page) {
    await page.goto('/cart');
    await page.getByRole('button', { name: 'Place order' }).click();
    await expect(page).toHaveURL(/\/orders\/KS-\d+$/);
}

test('an order under $50 pays shipping', async ({ page }) => {
    await page.goto('/');
    await addToCart(page, 'Enamel camp mug');
    await placeOrder(page);

    await expect(page.locator('[data-paid]')).toHaveText('$22.99');
});

test('an order from $50 ships free', async ({ page }) => {
    await page.goto('/');
    await addToCart(page, 'Steel bottle');
    await addToCart(page, 'Trail tee');
    await placeOrder(page);

    await expect(page.locator('[data-paid]')).toHaveText('$61.00');
});

test('quantities are charged', async ({ page }) => {
    await page.goto('/');
    await addToCart(page, 'Enamel camp mug');
    await page.goto('/cart');
    await setQuantity(page, 'Enamel camp mug', 3);
    await placeOrder(page);

    await expect(page.locator('[data-paid]')).toHaveText('$54.00');
});

test('the order empties the cart', async ({ page }) => {
    await page.goto('/');
    await addToCart(page, 'Ripstop cap');
    await placeOrder(page);

    await expect(page.getByLabel('Items in cart')).toHaveText('0');
});

test('a coupon is charged at checkout', async ({ page }) => {
    test.fail(true, 'Known bug, see NOTES.md: checkout charges the full price after SAVE10');

    await page.goto('/');
    await addToCart(page, 'Steel bottle');
    await addToCart(page, 'Trail tee');
    await page.goto('/cart');
    await page.getByLabel('Coupon code').fill('SAVE10');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByRole('status')).toHaveText('Coupon SAVE10 applied');
    await placeOrder(page);

    await expect(page.locator('[data-paid]')).toHaveText('$54.90');
});
