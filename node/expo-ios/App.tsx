import { StatusBar } from 'expo-status-bar';

import { sampleOrders } from './src/orders';
import { OrdersScreen } from './src/OrdersScreen';

export default function App() {
    return (
        <>
            <StatusBar style="dark" />
            <OrdersScreen orders={sampleOrders} />
        </>
    );
}
