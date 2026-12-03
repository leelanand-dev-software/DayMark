export const TODO_CATEGORIES = ["Personal", "Work", "Study", "Health"] as const;
export const TODO_PRIORITIES = ["Low", "Medium", "High"] as const;

export type TodoCategory = (typeof TODO_CATEGORIES)[number];
export type TodoPriority = (typeof TODO_PRIORITIES)[number];

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  category: TodoCategory;
  priority: TodoPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type NewTodo = Pick<Todo, "title" | "category" | "priority" | "dueDate">;

export type TodoChanges = Partial<
  Pick<Todo, "title" | "completed" | "category" | "priority" | "dueDate">
>;
