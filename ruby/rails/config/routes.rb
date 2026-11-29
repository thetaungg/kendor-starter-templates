Rails.application.routes.draw do
  root "todos#index"

  resources :todos, only: %i[create]
  get "api/todos" => "todos#api_index"

  # 200 when the app boots, 500 otherwise.
  get "up" => "rails/health#show", as: :rails_health_check
end
