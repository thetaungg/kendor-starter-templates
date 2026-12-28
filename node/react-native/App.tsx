import React from 'react';

import { sampleOrders } from './src/orders';
import { OrdersScreen } from './src/OrdersScreen';

export default function App() {
    return <OrdersScreen orders={sampleOrders} />;
}
