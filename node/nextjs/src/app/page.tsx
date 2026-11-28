import TodoList from "@/components/TodoList";
import { listTodos } from "@/lib/todos";

export default function Home() {
  return (
    <main>
      <h1>Todos</h1>
      <TodoList initial={listTodos()} />
    </main>
  );
}
