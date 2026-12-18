import { expect, test } from '@playwright/test';

import { addToCart, setQuantity } from './shop.js';

test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await addToCart(page, 'Enamel camp mug');
    await page.goto('/cart');
});

test('changing a quantity updates the total', async ({ page }) => {
    await setQuantity(page, 'Enamel camp mug', 2);

    const summary = page.getByLabel('Order summary');
    await expect(summary).toContainText('Subtotal$36.00');
    await expect(summary).toContainText('Total$40.99');
});

test('removing the last item empties the cart', async ({ page }) => {
    await page.getByRole('row', { name: /Enamel camp mug/ }).getByRole('button', { name: 'Remove' }).click();

    await expect(page.getByText('Your cart is empty.')).toBeVisible();
    await expect(page.getByLabel('Items in cart')).toHaveText('0');
});

test('applies a coupon to the cart total', async ({ page }) => {
    await page.getByLabel('Coupon code').fill('save10');
    await page.getByRole('button', { name: 'Apply' }).click();

    await expect(page.getByRole('status')).toHaveText('Coupon SAVE10 applied');
    await expect(page.getByLabel('Order summary')).toContainText('Discount−$1.80');
});

test('rejects an unknown coupon', async ({ page }) => {
    await page.getByLabel('Coupon code').fill('FREESTUFF');
    await page.getByRole('button', { name: 'Apply' }).click();

    await expect(page.getByRole('status')).toHaveText("That code isn't valid");
    await expect(page.getByLabel('Order summary')).not.toContainText('Discount');
});
