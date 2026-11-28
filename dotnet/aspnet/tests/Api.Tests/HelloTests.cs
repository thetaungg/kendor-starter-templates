using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Api.Tests;

public class HelloTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private record Greeting(string Message);

    [Fact]
    public async Task Greets_by_name()
    {
        var client = factory.CreateClient();

        var greeting = await client.GetFromJsonAsync<Greeting>("/api/hello?name=Ada");

        Assert.Equal("Hello, Ada!", greeting?.Message);
    }

    [Fact]
    public async Task Greets_the_world_without_a_name()
    {
        var client = factory.CreateClient();

        var greeting = await client.GetFromJsonAsync<Greeting>("/api/hello");

        Assert.Equal("Hello, world!", greeting?.Message);
    }
}
