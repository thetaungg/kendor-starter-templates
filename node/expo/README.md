# Expo app (TypeScript)

A small orders app in Expo. It opens in the Expo Go app on the Android phone beside the code, so nothing has to be
built, and an edit shows on the phone when you save.

## Run it

The `app` terminal tab installs the dependencies, runs Metro and opens the app on the phone.

Add packages with `npx expo install <package>`, which picks the version that fits. Expo Go only has the native
modules Expo ships. For any other, make a native project with `npx expo prebuild --platform android`, change the
commands in `kendor.yaml` as below and restart the sandbox:

```yaml
services:
  app:
    dev:
      command: npm start
  android:
    dev:
      command: npx expo run:android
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
