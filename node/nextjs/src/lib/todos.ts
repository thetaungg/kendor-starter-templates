export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

// Kept in memory: it resets when the dev server restarts.
const todos: Todo[] = [
  { id: 1, title: "Read the README", done: true },
  { id: 2, title: "Add a feature", done: false },
];

export function listTodos(): Todo[] {
  return todos;
}

export function addTodo(title: string): Todo {
  const trimmed = title.trim();

  if (trimmed === "") {
    throw new Error("A todo needs a title");
  }

  let nextId = 1;

  for (const todo of todos) {
    if (todo.id >= nextId) {
      nextId = todo.id + 1;
    }
  }

  const todo: Todo = { id: nextId, title: trimmed, done: false };
  todos.push(todo);

  return todo;
}
