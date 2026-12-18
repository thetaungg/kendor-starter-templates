import { expect, test } from '@playwright/test';

test('adds a product to the cart', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Add to cart' }).first().click();

    await page.waitForTimeout(500);

    expect(await page.locator('.badge').textContent()).toBe('1');
});

test('adds two different products', async ({ page }) => {
    await page.goto('/');

    const buttons = page.locator('.add-3fa9c1');

    await buttons.nth(0).click();
    await buttons.nth(1).click();

    await expect(page.locator('.badge')).toHaveText('2');
});
