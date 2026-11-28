import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import TodoList from "@/components/TodoList";

describe("TodoList", () => {
  it("shows every todo and marks the finished ones", () => {
    render(
      <TodoList
        initial={[
          { id: 1, title: "Done thing", done: true },
          { id: 2, title: "Open thing", done: false },
        ]}
      />,
    );

    expect(screen.getByText("Done thing").className).toBe("done");
    expect(screen.getByText("Open thing").className).toBe("");
  });
});
