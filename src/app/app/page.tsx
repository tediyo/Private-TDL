"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Todo = {
  id: number;
  text: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
};

async function api<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok || !data?.ok) throw new Error(data?.error ?? "Request failed");
  return data as T;
}

export default function AppPage() {
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const remaining = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos],
  );

  async function load() {
    setError(null);
    setLoading(true);
    try {
      const data = await api<{ ok: true; todos: Todo[] }>("/api/todos", {
        cache: "no-store",
      });
      setTodos(data.todos);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function addTodo(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setText("");
    setError(null);
    try {
      const data = await api<{ ok: true; todo: Todo }>("/api/todos", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      setTodos((t) => [data.todo, ...t]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add");
      setText(trimmed);
    }
  }

  async function toggle(todo: Todo) {
    const next = !todo.completed;
    setTodos((list) =>
      list.map((t) => (t.id === todo.id ? { ...t, completed: next } : t)),
    );
    try {
      const data = await api<{ ok: true; todo: Todo }>(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ completed: next }),
      });
      setTodos((list) =>
        list.map((t) => (t.id === todo.id ? data.todo : t)),
      );
    } catch {
      setTodos((list) =>
        list.map((t) =>
          t.id === todo.id ? { ...t, completed: todo.completed } : t,
        ),
      );
    }
  }

  async function remove(todo: Todo) {
    const prev = todos;
    setTodos((list) => list.filter((t) => t.id !== todo.id));
    try {
      await api<{ ok: true }>(`/api/todos/${todo.id}`, { method: "DELETE" });
    } catch {
      setTodos(prev);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-1 items-start justify-center bg-zinc-50 px-6 py-10 dark:bg-black">
      <main className="w-full max-w-2xl rounded-2xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Your todos
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {remaining} remaining
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/app/dashboard"
              className="rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
            >
              Dashboard
            </Link>
            <button
              onClick={logout}
              className="rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
            >
              Logout
            </button>
          </div>
        </div>

        <form onSubmit={addTodo} className="mt-5 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-10 flex-1 rounded-lg border border-black/10 bg-white px-3 text-sm outline-none focus:border-zinc-400 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-600"
            placeholder="Write a todo…"
          />
          <button className="h-10 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
            Add
          </button>
        </form>

        {error ? (
          <div className="mt-4 rounded-lg border border-red-500/20 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
            {error}
          </div>
        ) : null}

        <div className="mt-5">
          {loading ? (
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              Loading…
            </div>
          ) : todos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/15 p-8 text-center text-sm text-zinc-600 dark:border-white/15 dark:text-zinc-400">
              No todos yet. Add one above.
            </div>
          ) : (
            <ul className="space-y-2">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/10 dark:bg-zinc-900"
                >
                  <button
                    onClick={() => toggle(todo)}
                    className="flex flex-1 items-center gap-3 text-left"
                    type="button"
                    aria-label={
                      todo.completed ? "Mark incomplete" : "Mark complete"
                    }
                  >
                    <span
                      className={`grid h-5 w-5 place-items-center rounded border ${
                        todo.completed
                          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-50 dark:bg-zinc-50 dark:text-zinc-900"
                          : "border-black/20 bg-white dark:border-white/20 dark:bg-zinc-950"
                      }`}
                    >
                      {todo.completed ? "✓" : ""}
                    </span>
                    <span
                      className={`text-sm ${
                        todo.completed
                          ? "text-zinc-500 line-through dark:text-zinc-400"
                          : "text-zinc-900 dark:text-zinc-50"
                      }`}
                    >
                      {todo.text}
                    </span>
                  </button>
                  <button
                    onClick={() => remove(todo)}
                    className="rounded-lg px-2 py-1 text-sm text-zinc-500 hover:bg-black/5 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
                    type="button"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}

