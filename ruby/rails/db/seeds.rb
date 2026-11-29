# Runs once, when `bin/rails db:prepare` creates the database.
Todo.find_or_create_by!(title: "Read the README") { |todo| todo.done = true }
Todo.find_or_create_by!(title: "Add a feature")
