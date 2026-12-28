# Expo app with a native Android project (TypeScript)

A small orders app in Expo, with the `android/` folder that `expo prebuild` made. Use it when the work needs
native code: a library Expo Go doesn't have, or your own Kotlin. The first build takes a few minutes; after that
an edit to the TypeScript shows on the phone when you save.

## Run it

The `app` terminal tab installs the dependencies and runs Metro. The `android` tab builds the app and opens it on the
phone. Press **Run app** after changing something under `android/` or adding a native package.

After changing `app.json` or its plugins, make the native project again. This replaces edits made by hand in
`android/`:

```bash
npx expo prebuild --platform android --clean
```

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
- `app.json` is what `expo prebuild` makes it from.
