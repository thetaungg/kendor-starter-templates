local solution = require("solution")

describe("solve", function()
  it("doubles two", function()
    assert.are.equal(4, solution.solve(2))
  end)
end)
