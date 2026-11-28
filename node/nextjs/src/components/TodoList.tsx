"use client";

import { useState } from "react";

import type { Todo } from "@/lib/todos";

export default function TodoList({ initial }: { initial: Todo[] }) {
  const [todos, setTodos] = useState(initial);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function add(event: React.FormEvent) {
    event.preventDefault();

    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const body = await res.json();

    if (!res.ok) {
      setError(body.error);
      return;
    }

    setTodos([...todos, body]);
    setTitle("");
    setError(null);
  }

  return (
    <section>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id} className={todo.done ? "done" : undefined}>
            {todo.title}
          </li>
        ))}
      </ul>

      <form onSubmit={add}>
        <input
          aria-label="New todo"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
        <button type="submit">Add</button>
      </form>

      {error && <p role="alert">{error}</p>}
    </section>
  );
}
