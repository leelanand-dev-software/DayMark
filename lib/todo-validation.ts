import {
  TODO_CATEGORIES,
  TODO_PRIORITIES,
  type NewTodo,
  type TodoChanges,
} from "@/lib/todo-types";

type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCategory(value: unknown): value is NewTodo["category"] {
  return TODO_CATEGORIES.some((category) => category === value);
}

function isPriority(value: unknown): value is NewTodo["priority"] {
  return TODO_PRIORITIES.some((priority) => priority === value);
}

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validDueDate(value: unknown): value is string | null {
  return value === null || isDate(value);
}

export function validateNewTodo(value: unknown): ValidationResult<NewTodo> {
  if (!isRecord(value)) {
    return { ok: false, error: "Provide a todo object." };
  }

  const title = typeof value.title === "string" ? value.title.trim() : "";
  if (!title || title.length > 160) {
    return { ok: false, error: "Title must be between 1 and 160 characters." };
  }
  if (!isCategory(value.category)) {
    return { ok: false, error: "Choose a valid category." };
  }
  if (!isPriority(value.priority)) {
    return { ok: false, error: "Choose a valid priority." };
  }
  if (!validDueDate(value.dueDate)) {
    return { ok: false, error: "Due date must be a valid calendar date." };
  }

  return {
    ok: true,
    value: {
      title,
      category: value.category,
      priority: value.priority,
      dueDate: value.dueDate,
    },
  };
}

export function validateTodoChanges(value: unknown): ValidationResult<TodoChanges> {
  if (!isRecord(value)) {
    return { ok: false, error: "Provide todo changes." };
  }

  const changes: TodoChanges = {};
  const keys = Object.keys(value);
  if (keys.length === 0) {
    return { ok: false, error: "Provide at least one change." };
  }

  for (const key of keys) {
    const field = value[key];
    if (key === "title") {
      if (typeof field !== "string" || !field.trim() || field.trim().length > 160) {
        return { ok: false, error: "Title must be between 1 and 160 characters." };
      }
      changes.title = field.trim();
    } else if (key === "completed") {
      if (typeof field !== "boolean") {
        return { ok: false, error: "Completed must be true or false." };
      }
      changes.completed = field;
    } else if (key === "category") {
      if (!isCategory(field)) {
        return { ok: false, error: "Choose a valid category." };
      }
      changes.category = field;
    } else if (key === "priority") {
      if (!isPriority(field)) {
        return { ok: false, error: "Choose a valid priority." };
      }
      changes.priority = field;
    } else if (key === "dueDate") {
      if (!validDueDate(field)) {
        return { ok: false, error: "Due date must be a valid calendar date." };
      }
      changes.dueDate = field;
    } else {
      return { ok: false, error: `Unknown todo field: ${key}.` };
    }
  }

  return { ok: true, value: changes };
}
