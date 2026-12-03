"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  TODO_CATEGORIES,
  TODO_PRIORITIES,
  type Todo,
  type TodoCategory,
  type TodoPriority,
} from "@/lib/todo-types";

type View = "Today" | "Upcoming" | "All tasks" | "Completed";
type IconName =
  | "spark"
  | "sun"
  | "calendar"
  | "list"
  | "check"
  | "briefcase"
  | "book"
  | "heart"
  | "user"
  | "search"
  | "plus"
  | "trash"
  | "edit"
  | "close"
  | "arrow"
  | "clock";

const views: { label: View; icon: IconName }[] = [
  { label: "Today", icon: "sun" },
  { label: "Upcoming", icon: "calendar" },
  { label: "All tasks", icon: "list" },
  { label: "Completed", icon: "check" },
];

function Icon({
  name,
  size = 18,
}: {
  name: IconName;
  size?: number;
}) {
  const paths: Record<IconName, ReactNode> = {
    spark: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    list: (
      <>
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-13 5h18m-11 0v2h4v-2" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z" />
        <path d="M4 16h16M8 7h7" />
      </>
    ),
    heart: (
      <path d="M20.8 8.6c0 4.4-8.8 10-8.8 10s-8.8-5.6-8.8-10a4.6 4.6 0 0 1 8.8-1.7 4.6 4.6 0 0 1 8.8 1.7Z" />
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    plus: <path d="M12 5v14m-7-7h14" />,
    trash: (
      <>
        <path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" />
      </>
    ),
    edit: (
      <>
        <path d="m15 5 4 4M4 20l4.4-.9L19 8a2.1 2.1 0 0 0-3-3L5.4 15.6 4 20Z" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function localDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDueDate(value: string) {
  const today = localDate();
  if (value === today) return "Today";
  if (value < today) return "Overdue";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

async function responseError(response: Response) {
  const body: unknown = await response.json().catch(() => null);
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
  ) {
    return body.error;
  }
  return "Something went wrong. Please try again.";
}

export default function TodoDashboard() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [today, setToday] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState<View>("Today");
  const [category, setCategory] = useState<TodoCategory | null>(null);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [newCategory, setNewCategory] = useState<TodoCategory>("Personal");
  const [newPriority, setNewPriority] = useState<TodoPriority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedTitle, setEditedTitle] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/todos", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response));
        return (await response.json()) as Todo[];
      })
      .then((loadedTodos) => {
        setToday(localDate());
        setDueDate(localDate());
        setTodos(loadedTodos);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Could not load todos.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const counts = useMemo(() => {
    const active = todos.filter((todo) => !todo.completed);
    return {
      today: active.filter((todo) => !todo.dueDate || todo.dueDate <= today).length,
      upcoming: active.filter((todo) => todo.dueDate && todo.dueDate > today).length,
      completed: todos.filter((todo) => todo.completed).length,
    };
  }, [todos, today]);

  const visibleTodos = useMemo(() => {
    let result = todos;

    if (category) {
      result = result.filter((todo) => todo.category === category && !todo.completed);
    } else if (view === "Today") {
      result = result.filter(
        (todo) => !todo.completed && (!todo.dueDate || todo.dueDate <= today),
      );
    } else if (view === "Upcoming") {
      result = result.filter(
        (todo) => !todo.completed && todo.dueDate !== null && todo.dueDate > today,
      );
    } else if (view === "Completed") {
      result = result.filter((todo) => todo.completed);
    }

    const normalizedSearch = search.trim().toLowerCase();
    if (normalizedSearch) {
      result = result.filter(
        (todo) =>
          todo.title.toLowerCase().includes(normalizedSearch) ||
          todo.category.toLowerCase().includes(normalizedSearch),
      );
    }

    return result;
  }, [category, search, today, todos, view]);

  const completedToday = todos.filter(
    (todo) => todo.completed && (!todo.dueDate || todo.dueDate <= today),
  ).length;
  const dailyTotal = counts.today + completedToday;
  const progress = dailyTotal === 0 ? 0 : Math.round((completedToday / dailyTotal) * 100);
  const heading = category ?? view;

  async function createTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    setCreating(true);
    setError("");
    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category: newCategory,
          priority: newPriority,
          dueDate: dueDate || null,
        }),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const todo = (await response.json()) as Todo;
      setTodos((current) => [todo, ...current]);
      setTitle("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not add todo.");
    } finally {
      setCreating(false);
    }
  }

  async function updateTodo(id: string, changes: Partial<Todo>) {
    setPendingId(id);
    setError("");
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const updated = (await response.json()) as Todo;
      setTodos((current) => current.map((todo) => (todo.id === id ? updated : todo)));
      if (editingId === id) setEditingId(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update todo.");
    } finally {
      setPendingId(null);
    }
  }

  async function removeTodo(id: string) {
    setPendingId(id);
    setError("");
    try {
      const response = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await responseError(response));
      setTodos((current) => current.filter((todo) => todo.id !== id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete todo.");
    } finally {
      setPendingId(null);
    }
  }

  function chooseView(nextView: View) {
    setView(nextView);
    setCategory(null);
  }

  function startEditing(todo: Todo) {
    setEditingId(todo.id);
    setEditedTitle(todo.title);
  }

  function saveEdit(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const nextTitle = editedTitle.trim();
    if (!nextTitle) {
      setError("A task needs a title.");
      return;
    }
    if (nextTitle === todos.find((todo) => todo.id === id)?.title) {
      setEditingId(null);
      return;
    }
    void updateTodo(id, { title: nextTitle });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Daymark home">
          <span className="brand-mark">
            <Icon name="spark" size={21} />
          </span>
          <span>daymark<span className="brand-period">.</span></span>
        </Link>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Task views">
          {views.map((item) => {
            const active = !category && view === item.label;
            const count =
              item.label === "Today"
                ? counts.today
                : item.label === "Upcoming"
                  ? counts.upcoming
                  : item.label === "Completed"
                    ? counts.completed
                    : todos.filter((todo) => !todo.completed).length;
            return (
              <button
                className={`nav-item${active ? " active" : ""}`}
                key={item.label}
                onClick={() => chooseView(item.label)}
                type="button"
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
                <span className="nav-count">{count}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-section-heading">
          <span className="sidebar-label">CATEGORIES</span>
        </div>
        <nav className="category-nav" aria-label="Task categories">
          {TODO_CATEGORIES.map((item) => (
            <button
              className={`nav-item category-item${category === item ? " active" : ""}`}
              key={item}
              onClick={() => {
                setCategory(item);
                setView("All tasks");
              }}
              type="button"
            >
              <span className={`category-dot ${item.toLowerCase()}`} />
              <span>{item}</span>
              <span className="nav-count">
                {todos.filter((todo) => todo.category === item && !todo.completed).length}
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="focus-card">
            <div className="focus-topline">
              <span className="focus-icon"><Icon name="spark" size={15} /></span>
              <span>DAILY FOCUS</span>
            </div>
            <p>{progress === 100 ? "All caught up!" : "One step at a time."}</p>
            <div className="focus-progress">
              <span style={{ width: `${progress}%` }} />
            </div>
            <small>{progress}% of today complete</small>
          </div>
          <div className="profile">
            <div className="avatar">D</div>
            <div className="profile-copy">
              <strong>My workspace</strong>
              <span>Personal plan</span>
            </div>
            <span className="profile-menu" aria-hidden="true">···</span>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{heading}</strong></div>
          <label className="search-box">
            <Icon name="search" size={17} />
            <input
              aria-label="Search tasks"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              type="search"
              value={search}
            />
            <kbd>⌘ K</kbd>
          </label>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">YOUR DAY, IN FOCUS</p>
              <h1>{category ? `${category} tasks` : view === "Today" ? "Make room for what matters." : heading}</h1>
              <p className="welcome-subtitle">
                {category
                  ? `A little progress in ${category.toLowerCase()} goes a long way.`
                  : view === "Today"
                    ? "A clear mind starts with a clear plan."
                    : view === "Upcoming"
                      ? "Here’s what’s coming up next."
                      : view === "Completed"
                        ? "Look at everything you’ve accomplished."
                        : "Everything you want to get done, in one place."}
              </p>
            </div>
            <div className="welcome-mark" aria-hidden="true">
              <div className="mark-orbit orbit-one" />
              <div className="mark-orbit orbit-two" />
              <div className="mark-center"><Icon name="spark" size={25} /></div>
            </div>
          </section>

          <section className="stats-grid" aria-label="Task summary">
            <article className="stat-card stat-today">
              <div className="stat-icon"><Icon name="sun" size={18} /></div>
              <div className="stat-label">ON YOUR PLATE</div>
              <div className="stat-value">{counts.today}<span>tasks today</span></div>
              <div className="stat-note">{counts.today === 0 ? "A little breathing room." : "You’ve got this."}</div>
            </article>
            <article className="stat-card">
              <div className="stat-icon mint"><Icon name="check" size={18} /></div>
              <div className="stat-label">COMPLETED</div>
              <div className="stat-value">{counts.completed}<span>tasks done</span></div>
              <div className="stat-note">Every small win counts.</div>
            </article>
            <article className="stat-card">
              <div className="stat-icon peach"><Icon name="calendar" size={18} /></div>
              <div className="stat-label">COMING UP</div>
              <div className="stat-value">{counts.upcoming}<span>upcoming</span></div>
              <div className="stat-note">Plan ahead, stress less.</div>
            </article>
          </section>

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <div className="section-title-row">
                  <h2>{heading}</h2>
                  <span className="task-count">{visibleTodos.length}</span>
                </div>
                <p>{category ? "Your tasks in this category" : "Keep your momentum going"}</p>
              </div>
              <div className="sort-label"><Icon name="list" size={15} /> <span>Priority &amp; date</span></div>
            </div>

            <form className="composer" onSubmit={createTodo}>
              <div className="composer-main">
                <span className="composer-plus"><Icon name="plus" size={19} /></span>
                <input
                  aria-label="New task title"
                  maxLength={160}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="What needs to get done?"
                  value={title}
                />
                <button className="add-button" disabled={creating || !title.trim()} type="submit">
                  {creating ? "Adding..." : "Add task"} <Icon name="arrow" size={16} />
                </button>
              </div>
              <div className="composer-options">
                <label className="select-wrap">
                  <span className={`category-dot ${newCategory.toLowerCase()}`} />
                  <select
                    aria-label="Task category"
                    onChange={(event) => setNewCategory(event.target.value as TodoCategory)}
                    value={newCategory}
                  >
                    {TODO_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label className="select-wrap priority-select">
                  <span className={`priority-dot ${newPriority.toLowerCase()}`} />
                  <select
                    aria-label="Task priority"
                    onChange={(event) => setNewPriority(event.target.value as TodoPriority)}
                    value={newPriority}
                  >
                    {TODO_PRIORITIES.map((item) => <option key={item} value={item}>{item} priority</option>)}
                  </select>
                </label>
                <label className="date-wrap">
                  <Icon name="calendar" size={15} />
                  <input
                    aria-label="Due date"
                    onChange={(event) => setDueDate(event.target.value)}
                    type="date"
                    value={dueDate}
                  />
                </label>
              </div>
            </form>

            {error && (
              <div className="error-banner" role="alert">
                <span>{error}</span>
                <button aria-label="Dismiss error" onClick={() => setError("")} type="button">
                  <Icon name="close" size={16} />
                </button>
              </div>
            )}

            <div className="task-list" aria-live="polite">
              {loading ? (
                <div className="loading-state"><span className="spinner" /> Loading your tasks...</div>
              ) : visibleTodos.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-illustration">
                    <span className="empty-sun"><Icon name={view === "Completed" ? "check" : "spark"} size={24} /></span>
                    <span className="empty-line line-one" />
                    <span className="empty-line line-two" />
                    <span className="empty-leaf" />
                  </div>
                  <h3>{search ? "No matching tasks" : view === "Completed" ? "Your wins will show up here." : "A fresh page."}</h3>
                  <p>{search ? "Try a different search term." : "Add a task above and take the first small step."}</p>
                </div>
              ) : (
                visibleTodos.map((todo) => {
                  const isOverdue = todo.dueDate !== null && todo.dueDate < today && !todo.completed;
                  return (
                    <article className={`task-row${todo.completed ? " is-complete" : ""}`} key={todo.id}>
                      <button
                        aria-label={todo.completed ? `Mark ${todo.title} incomplete` : `Complete ${todo.title}`}
                        className={`task-checkbox${todo.completed ? " checked" : ""}`}
                        disabled={pendingId === todo.id}
                        onClick={() => void updateTodo(todo.id, { completed: !todo.completed })}
                        type="button"
                      >
                        {todo.completed && <Icon name="check" size={14} />}
                      </button>
                      <div className="task-copy">
                        {editingId === todo.id ? (
                          <form className="edit-form" onSubmit={(event) => saveEdit(event, todo.id)}>
                            <input
                              aria-label="Edit task title"
                              autoFocus
                              maxLength={160}
                              onChange={(event) => setEditedTitle(event.target.value)}
                              value={editedTitle}
                            />
                            <button className="save-edit" disabled={pendingId === todo.id} type="submit">Save</button>
                            <button className="cancel-edit" aria-label="Cancel edit" onClick={() => setEditingId(null)} type="button"><Icon name="close" size={15} /></button>
                          </form>
                        ) : (
                          <>
                            <h3>{todo.title}</h3>
                            <div className="task-meta">
                              <span className="task-category"><span className={`category-dot ${todo.category.toLowerCase()}`} />{todo.category}</span>
                              <span className="meta-divider" />
                              <span className={`task-due${isOverdue ? " overdue" : ""}`}>
                                <Icon name="clock" size={13} />{todo.dueDate ? formatDueDate(todo.dueDate) : "No date"}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                      <span className={`priority-pill ${todo.priority.toLowerCase()}`}>
                        <span className="priority-dot" />{todo.priority}
                      </span>
                      <div className="task-actions">
                        <button aria-label={`Edit ${todo.title}`} disabled={pendingId === todo.id} onClick={() => startEditing(todo)} type="button">
                          <Icon name="edit" size={16} />
                        </button>
                        <button aria-label={`Delete ${todo.title}`} disabled={pendingId === todo.id} onClick={() => void removeTodo(todo.id)} type="button">
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {!loading && visibleTodos.length > 0 && (
              <div className="list-footer">
                <span><Icon name="check" size={15} /> You’re making progress.</span>
                <span>{visibleTodos.filter((todo) => todo.completed).length} of {visibleTodos.length} done</span>
              </div>
            )}
          </section>

          <footer className="page-footer">
            <span>Small steps, steady progress.</span>
            <span className="footer-spark"><Icon name="spark" size={14} /> Made for your day</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
