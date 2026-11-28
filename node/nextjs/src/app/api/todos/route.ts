import { addTodo, listTodos } from "@/lib/todos";

export function GET() {
  return Response.json(listTodos());
}

export async function POST(request: Request) {
  const body = (await request.json()) as { title?: string };

  try {
    const todo = addTodo(body.title ?? "");

    return Response.json(todo, { status: 201 });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
