var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => Results.Content(
    "<h1>ASP.NET Core is running</h1><p>Try <a href=\"/api/hello?name=Ada\">/api/hello?name=Ada</a>.</p>",
    "text/html"));

app.MapGet("/api/hello", (string? name) =>
{
    var who = string.IsNullOrWhiteSpace(name) ? "world" : name;

    return Results.Ok(new { message = $"Hello, {who}!" });
});

app.Run();

// Lets the tests start the app in memory with WebApplicationFactory<Program>.
public partial class Program;
