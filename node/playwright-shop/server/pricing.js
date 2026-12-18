export const FREE_SHIPPING_FROM = 5000;
export const SHIPPING = 499;

export const COUPONS = {
    SAVE10: 10,
};

// An object so the review checks can swap a rule for a broken one.
export const pricing = {
    lineTotal(item) {
        return item.price * item.quantity;
    },

    shipping(subtotal) {
        if (subtotal === 0 || subtotal >= FREE_SHIPPING_FROM) {
            return 0;
        }

        return SHIPPING;
    },

    discount(subtotal, coupon) {
        const percent = COUPONS[coupon];

        if (!percent) {
            return 0;
        }

        return Math.round((subtotal * percent) / 100);
    },
};

export function totals(items, coupon) {
    let subtotal = 0;

    for (const item of items) {
        subtotal += pricing.lineTotal(item);
    }

    const discount = pricing.discount(subtotal, coupon);
    const shipping = pricing.shipping(subtotal - discount);

    return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
