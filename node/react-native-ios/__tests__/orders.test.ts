import { sampleOrders, searchOrders } from '../src/orders';

test('a blank search keeps every order', () => {
    expect(searchOrders(sampleOrders, '  ')).toEqual(sampleOrders);
});

test('search ignores case', () => {
    const names = searchOrders(sampleOrders, 'grace').map(order => order.customer);

    expect(names).toEqual(['Grace Hopper']);
});
