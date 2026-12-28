# Android app (Kotlin, Compose)

A small orders app built with Jetpack Compose. It builds by itself and opens on the phone beside the code.
The first build takes about half a minute.

## Run it

The `app` terminal tab builds the app, opens it and then shows its logs. It doesn't rebuild on save: after
an edit, press **Run app** above the phone. That takes a few seconds.

Use the phone with your mouse and keyboard. `adb` works in the terminal too.

## Test it

```bash
./gradlew testDebugUnitTest
```

Or click **Run tests** in the Tests view.

## Files

- `app/src/main/java/com/example/orders/OrdersScreen.kt` draws the screen.
- `app/src/main/java/com/example/orders/Orders.kt` holds the orders and the search.
- `app/src/main/java/com/example/orders/MainActivity.kt` starts the app.
- `app/src/test/` holds the tests.
- `app/build.gradle.kts` lists the dependencies.
