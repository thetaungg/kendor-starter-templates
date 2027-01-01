/** Small texts that are still there after the app was closed. AsyncStorage on the phone, a Map in the tests. */
export interface Storage {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
}
