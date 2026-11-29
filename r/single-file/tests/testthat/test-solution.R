# testthat runs this file from tests/testthat, so the solution is two folders up.
source(file.path("..", "..", "solution.R"))

test_that("solve doubles two", {
  expect_equal(solve(2), 4)
})
