import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Depot } from './server/depot';
import { createRound } from './src/round';
import { RoundScreen } from './src/RoundScreen';

const depot = new Depot(AsyncStorage);
const round = createRound({ api: depot, storage: AsyncStorage });

export default function App() {
    useEffect(() => {
        let stop = () => {};
        let closed = false;

        void depot.open().then(() => {
            if (!closed) stop = round.start();
        });

        return () => {
            closed = true;
            stop();
        };
    }, []);

    return (
        <>
            <StatusBar style="dark" />
            <RoundScreen round={round} depot={depot} />
        </>
    );
}
