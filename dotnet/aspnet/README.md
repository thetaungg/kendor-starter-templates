# ASP.NET Core API (C#)

A small ASP.NET Core minimal API on .NET 10. It starts by itself and shows in the preview. The first
start takes a minute while NuGet downloads packages.

## Run it

The app is already running in the `app` terminal tab. It doesn't reload on save, so restart it after
you edit. To restart it, click the `app` terminal tab, press Ctrl+C, then press ↑ and Enter.

Try these paths in the preview:

- `/` shows the home page.
- `/api/hello?name=Ada` returns `{"message": "Hello, Ada!"}`.

## Test it

```bash
dotnet test
```

Or click **Run tests** in the Tests view. That runs the same tests used for grading.

## Files

- `src/Api/Program.cs` holds the routes.
- `tests/Api.Tests/HelloTests.cs` holds the tests.
- `src/Api/Api.csproj` and `tests/Api.Tests/Api.Tests.csproj` list the dependencies.
