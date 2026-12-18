import { SHIPPING } from '../server/pricing.js';

// Planted regressions: a good suite fails on each of them.
export const MUTANTS = {
    quantity: 'charges every line once, whatever the quantity',
    shipping: 'charges shipping on orders that should ship free',
    remove: 'Remove does nothing',
};

export function applyMutant(name, { pricing, behaviour }) {
    if (name === 'quantity') {
        pricing.lineTotal = item => item.price;
        return;
    }

    if (name === 'shipping') {
        pricing.shipping = subtotal => (subtotal === 0 ? 0 : SHIPPING);
        return;
    }

    if (name === 'remove') {
        behaviour.removeItem = () => {};
        return;
    }

    throw new Error(`Unknown mutant: ${name}`);
}
