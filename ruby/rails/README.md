# Rails app on PostgreSQL

A Rails app with a page, a form and a JSON endpoint, on the PostgreSQL that runs inside this sandbox.
It starts by itself and picks up your changes when you refresh the preview.

## Run it

Rails is already running in the `app` terminal tab. If it gets stuck, restart it: click the `app` tab,
press Ctrl+C, then press ↑ and Enter.

## Files

- `app/controllers/todos_controller.rb` handles the page, the form and `/api/todos`, the place to start.
- `app/models/todo.rb` is the `Todo` model; after adding a migration with `bundle exec rails generate migration`,
  run `bundle exec rails db:migrate` in a new terminal.
- `app/views/todos/index.html.erb` is the page.
- `config/database.yml` reads the database settings Kendor provides.
- `spec/` holds the tests, which run from the Tests tab (`bundle exec rspec` in a terminal does the same).
  They use a test database of their own.
- `Gemfile` lists the gems. To add one, run `bundle add <name>` in a new terminal.
