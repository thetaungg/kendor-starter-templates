import { expect, test } from '@playwright/test';

test('applies a coupon', async ({ page }) => {
    await page.goto('/');

    const added = page.waitForResponse('/api/cart');
    await page.getByRole('button', { name: 'Add to cart' }).first().click();
    await added;

    await page.goto('/cart');
    await page.getByLabel('Coupon code').fill('SAVE10');
    await page.getByRole('button', { name: 'Apply' }).click();

    await expect(page.getByText('applied')).toBeVisible();
});

// TODO(priya): removing items, quantities, checkout
