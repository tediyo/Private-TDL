import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getUserFromRequest();
  if (!user) redirect("/login?next=/app/dashboard");

  const db = getDb();
  const counts = db
    .prepare(
      `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as done,
        SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END) as remaining
      FROM todos
      WHERE user_id = ?
    `,
    )
    .get(user.id) as { total: number; done: number | null; remaining: number | null };

  const total = counts.total ?? 0;
  const done = counts.done ?? 0;
  const remaining = counts.remaining ?? 0;

  return (
    <div className="flex flex-1 items-start justify-center bg-zinc-50 px-6 py-10 dark:bg-black">
      <main className="w-full max-w-2xl rounded-2xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Welcome, {user.name?.trim() ? user.name : user.email}
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Here’s a quick overview.
            </p>
          </div>
          <Link
            href="/app"
            className="rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-100 dark:hover:bg-white/5"
          >
            Back to todos
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">Total</div>
            <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {total}
            </div>
          </div>
          <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">Done</div>
            <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {done}
            </div>
          </div>
          <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">
              Remaining
            </div>
            <div className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {remaining}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-black/10 bg-zinc-50 p-4 text-sm text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200">
          Tip: use the todos page to add items, then come back here to see your
          progress.
        </div>
      </main>
    </div>
  );
}

