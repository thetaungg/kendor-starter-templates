require "rails_helper"

RSpec.describe "Todos", type: :request do
  it "lists todos as JSON" do
    Todo.create!(title: "Write tests", done: true)

    get "/api/todos"

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body.last).to include("title" => "Write tests", "done" => true)
  end

  it "adds a todo from the form" do
    post "/todos", params: { todo: { title: "Ship it" } }

    expect(response).to redirect_to("/")
    expect(Todo.exists?(title: "Ship it")).to be(true)
  end

  it "shows the error for an empty title" do
    post "/todos", params: { todo: { title: "   " } }

    expect(response).to have_http_status(:unprocessable_content)
    expect(response.body).to include("Title can&#39;t be blank")
  end
end
