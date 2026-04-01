import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 font-sans dark:bg-black">
      <main className="w-full max-w-xl rounded-2xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          TDL
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          A simple todo list that saves per account.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            href="/login"
          >
            Login / Register
          </Link>
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg border border-black/10 px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-50 dark:hover:bg-white/5"
            href="/app"
          >
            Go to app
          </Link>
        </div>
      </main>
    </div>
  );
}
