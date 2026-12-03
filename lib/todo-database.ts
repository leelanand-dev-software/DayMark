import "server-only";

import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { NewTodo, Todo, TodoChanges, TodoCategory, TodoPriority } from "@/lib/todo-types";

type TodoRow = {
  id: string;
  title: string;
  completed: number;
  category: TodoCategory;
  priority: TodoPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
};

const globalForDatabase = globalThis as typeof globalThis & {
  todoDatabase?: Database.Database;
};

function getDatabasePath() {
  const dataDirectory = join(process.cwd(), "data");
  mkdirSync(dataDirectory, { recursive: true });
  return join(dataDirectory, "todos.sqlite");
}

function mapTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed === 1,
    category: row.category,
    priority: row.priority,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getDatabase() {
  if (!globalForDatabase.todoDatabase) {
    const database = new Database(getDatabasePath());
    database.pragma("journal_mode = WAL");
    database.exec(`
      CREATE TABLE IF NOT EXISTS todos (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
        completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
        category TEXT NOT NULL CHECK (category IN ('Personal', 'Work', 'Study', 'Health')),
        priority TEXT NOT NULL CHECK (priority IN ('Low', 'Medium', 'High')),
        due_date TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS todos_due_date_idx ON todos (due_date);
      CREATE INDEX IF NOT EXISTS todos_completed_idx ON todos (completed);
    `);
    globalForDatabase.todoDatabase = database;
  }

  return globalForDatabase.todoDatabase;
}

export function listTodos(): Todo[] {
  const rows = getDatabase()
    .prepare<[], TodoRow>(
      "SELECT id, title, completed, category, priority, due_date, created_at, updated_at FROM todos ORDER BY completed ASC, due_date IS NULL ASC, due_date ASC, created_at DESC",
    )
    .all();

  return rows.map(mapTodo);
}

export function createTodo(input: NewTodo): Todo {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  getDatabase()
    .prepare(
      "INSERT INTO todos (id, title, completed, category, priority, due_date, created_at, updated_at) VALUES (?, ?, 0, ?, ?, ?, ?, ?)",
    )
    .run(id, input.title, input.category, input.priority, input.dueDate, now, now);

  const todo = getTodo(id);
  if (!todo) {
    throw new Error("Created todo could not be loaded.");
  }
  return todo;
}

export function getTodo(id: string): Todo | undefined {
  const row = getDatabase()
    .prepare<[string], TodoRow>(
      "SELECT id, title, completed, category, priority, due_date, created_at, updated_at FROM todos WHERE id = ?",
    )
    .get(id);

  return row ? mapTodo(row) : undefined;
}

export function updateTodo(id: string, changes: TodoChanges): Todo | undefined {
  const columns: Record<keyof TodoChanges, string> = {
    title: "title",
    completed: "completed",
    category: "category",
    priority: "priority",
    dueDate: "due_date",
  };
  const entries = Object.entries(changes) as [keyof TodoChanges, TodoChanges[keyof TodoChanges]][];
  const assignments = entries.map(([key]) => `${columns[key]} = ?`);
  const values = entries.map(([key, value]) =>
    key === "completed" ? (value ? 1 : 0) : value,
  );
  const database = getDatabase();

  const result = database
    .prepare(
      `UPDATE todos SET ${assignments.join(", ")}, updated_at = ? WHERE id = ?`,
    )
    .run(...values, new Date().toISOString(), id);

  return result.changes > 0 ? getTodo(id) : undefined;
}

export function deleteTodo(id: string): boolean {
  return (
    getDatabase()
      .prepare("DELETE FROM todos WHERE id = ?")
      .run(id).changes > 0
  );
}
