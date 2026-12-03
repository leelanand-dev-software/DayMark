import { deleteTodo, updateTodo } from "@/lib/todo-database";
import { validateTodoChanges } from "@/lib/todo-validation";

type TodoRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: TodoRouteContext) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const result = validateTodoChanges(body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  try {
    const { id } = await params;
    const todo = updateTodo(id, result.value);
    if (!todo) {
      return Response.json({ error: "Todo not found." }, { status: 404 });
    }
    return Response.json(todo);
  } catch (error) {
    console.error("Could not update todo:", error);
    return Response.json({ error: "Could not update todo." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: TodoRouteContext) {
  try {
    const { id } = await params;
    if (!deleteTodo(id)) {
      return Response.json({ error: "Todo not found." }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Could not delete todo:", error);
    return Response.json({ error: "Could not delete todo." }, { status: 500 });
  }
}
