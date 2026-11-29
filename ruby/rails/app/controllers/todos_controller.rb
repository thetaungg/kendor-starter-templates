class TodosController < ApplicationController
  def index
    @todos = Todo.order(:created_at, :id)
    @todo = Todo.new
  end

  def create
    @todo = Todo.new(title: params.dig(:todo, :title))

    if @todo.save
      redirect_to root_path
    else
      @todos = Todo.order(:created_at, :id)
      render :index, status: :unprocessable_content
    end
  end

  def api_index
    render json: Todo.order(:created_at, :id).as_json(only: %i[id title done])
  end
end
