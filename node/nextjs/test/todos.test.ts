import { describe, expect, it } from "vitest";

import { addTodo, listTodos } from "@/lib/todos";

describe("todos", () => {
  it("adds a todo with the next id", () => {
    const before = listTodos().length;
    const todo = addTodo("  Write tests  ");

    expect(todo.title).toBe("Write tests");
    expect(todo.done).toBe(false);
    expect(listTodos()).toHaveLength(before + 1);
  });

  it("refuses an empty title", () => {
    expect(() => addTodo("   ")).toThrow("A todo needs a title");
  });
});
