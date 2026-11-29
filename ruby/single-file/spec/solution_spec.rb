require_relative "../solution"

RSpec.describe "solve" do
  it "doubles two" do
    expect(solve(2)).to eq(4)
  end
end
