import { expect, test } from '@playwright/test';

import { addToCart } from './shop.js';

test('adds a product to the cart', async ({ page }) => {
    await page.goto('/');
    await addToCart(page, 'Enamel camp mug');

    await expect(page.getByLabel('Items in cart')).toHaveText('1');
});

test('adds two different products', async ({ page }) => {
    await page.goto('/');
    await addToCart(page, 'Enamel camp mug');
    await addToCart(page, 'Trail tee');

    await expect(page.getByLabel('Items in cart')).toHaveText('2');
});
