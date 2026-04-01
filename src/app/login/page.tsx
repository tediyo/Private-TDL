import { Suspense } from "react";
import LoginClient from "./LoginClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center bg-zinc-50 px-6 dark:bg-black">
          <main className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-950">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">
              Loading…
            </div>
          </main>
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}

