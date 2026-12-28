# Expo web app (TypeScript)

A small orders app in Expo that runs in the browser. It's written with React Native components, and React Native for
Web draws them in the preview, so it needs no phone and nothing has to be built.

## Run it

The `app` terminal tab installs the dependencies and starts Expo. An edit shows in the preview when you save.

Add packages with `npx expo install <package>`, which picks the version that fits. Check that a package supports the
web first: some only work on a phone.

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
