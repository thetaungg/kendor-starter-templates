import { expect } from '@playwright/test';

export async function addToCart(page, name) {
    const badge = page.getByLabel('Items in cart');
    const before = Number(await badge.textContent());
    const card = page.getByRole('article').filter({ hasText: name });

    await card.getByRole('button', { name: 'Add to cart' }).click();
    await expect(badge).toHaveText(String(before + 1));
}

export async function setQuantity(page, name, quantity) {
    const input = page.getByLabel(`Quantity for ${name}`);

    await input.fill(String(quantity));
    await input.blur();
    await expect(page.getByLabel(`Quantity for ${name}`)).toHaveValue(String(quantity));
}
