require "rails_helper"

RSpec.describe Todo do
  it "trims the title" do
    expect(Todo.create!(title: "  Ship it  ").title).to eq("Ship it")
  end

  it "needs a title" do
    expect(Todo.new(title: "   ")).not_to be_valid
  end
end
