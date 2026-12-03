import { createTodo, listTodos } from "@/lib/todo-database";
import { validateNewTodo } from "@/lib/todo-validation";

export function GET() {
  try {
    return Response.json(listTodos());
  } catch (error) {
    console.error("Could not load todos:", error);
    return Response.json({ error: "Could not load todos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const result = validateNewTodo(body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  try {
    return Response.json(createTodo(result.value), { status: 201 });
  } catch (error) {
    console.error("Could not create todo:", error);
    return Response.json({ error: "Could not create todo." }, { status: 500 });
  }
}
