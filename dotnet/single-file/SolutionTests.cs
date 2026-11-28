public class SolutionTests
{
    [Fact]
    public void Adds_two_numbers() => Assert.Equal(5, Solution.Add(2, 3));

    [Fact]
    public void Adds_negative_numbers() => Assert.Equal(-1, Solution.Add(2, -3));
}
