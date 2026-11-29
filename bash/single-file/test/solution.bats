setup() {
  bats_load_library bats-support
  bats_load_library bats-assert
  source "$BATS_TEST_DIRNAME/../solution.sh"
}

@test "doubles two" {
  run solve 2
  assert_success
  assert_output "4"
}
