# Expo app on an iPhone (TypeScript)

A small orders app in Expo. It opens in the Expo Go app on the iPhone beside the code, so nothing has to be built,
and an edit shows on the iPhone when you save.

## Run it

Press **Start iPhone** in the preview. The `app` terminal tab installs the dependencies and runs Metro, and the app
opens on the iPhone once Metro is ready.

Add packages with `npx expo install <package>`, which picks the version that fits. Expo Go only has the native
modules Expo ships, so a package with its own native code won't work here.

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
