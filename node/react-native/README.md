# React Native app (TypeScript)

A small orders app in React Native, without Expo. It builds by itself and opens on the Android phone beside
the code. The first build takes a couple of minutes; after that an edit shows on the phone when you save.

## Run it

The `app` terminal tab installs the dependencies and runs Metro. The `android` tab builds the app and opens it on the
phone. Press **Run app** after changing something under `android/` or adding a native package.

Use the phone with your mouse and keyboard. `adb` works in the terminal too.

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
- `android/` is the native project.
