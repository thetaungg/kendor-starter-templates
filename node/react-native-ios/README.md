# React Native app on an iPhone (TypeScript)

A small orders app in React Native, without Expo. It opens on the iPhone beside the code, and an edit shows there when
you save.

## Run it

Press **Start iPhone** in the preview. The `app` terminal tab installs the dependencies and runs Metro, and the app
opens on the iPhone once Metro is ready.

The app itself is built on a Mac, so you don't need one. After changing something under `ios/` or adding a package with
native code, press **Restart iPhone**: it builds the app again, which takes about a minute.

Use the iPhone with your mouse and keyboard.

## Test it

```bash
npx jest
```

Or click **Run tests** in the Tests view.

## Files

- `src/OrdersScreen.tsx` draws the screen.
- `src/orders.ts` holds the orders and the search.
- `App.tsx` starts the app.
- `__tests__/` holds the tests.
- `ios/` is the native project.
