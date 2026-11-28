# Spring Boot app (Kotlin)

A small Spring Boot web app in Kotlin, built with Gradle. It starts by itself and shows in the preview.
The first start takes a few minutes while Gradle downloads itself, Kotlin and the dependencies.

## Run it

The app is already running in the `app` terminal tab. It doesn't reload on save, so restart it after
you edit. To restart it, click the `app` terminal tab, press Ctrl+C, then press ↑ and Enter.

Try these paths in the preview:

- `/` shows a short message.
- `/api/hello?name=Ada` returns `{"message": "Hello, Ada!"}`.

## Test it

```bash
sh ./gradlew test
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading.

## Files

- `src/main/kotlin/com/example/demo/HelloController.kt` holds the routes.
- `src/main/kotlin/com/example/demo/DemoApplication.kt` starts the app.
- `src/test/kotlin/com/example/demo/` holds the tests.
- `build.gradle.kts` lists the dependencies.
