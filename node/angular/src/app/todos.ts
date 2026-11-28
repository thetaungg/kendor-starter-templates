export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

export function addTodo(todos: Todo[], title: string): Todo[] {
  const trimmed = title.trim();

  if (trimmed === '') {
    throw new Error('A todo needs a title');
  }

  let nextId = 1;

  for (const todo of todos) {
    if (todo.id >= nextId) {
      nextId = todo.id + 1;
    }
  }

  return [...todos, { id: nextId, title: trimmed, done: false }];
}
