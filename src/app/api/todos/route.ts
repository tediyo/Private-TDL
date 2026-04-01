import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

const CreateSchema = z.object({
  text: z.string().trim().min(1).max(500),
});

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, text, completed, created_at, updated_at FROM todos WHERE user_id = ? ORDER BY id DESC",
    )
    .all(user.id) as Array<{
    id: number;
    text: string;
    completed: number;
    created_at: string;
    updated_at: string;
  }>;

  return NextResponse.json({
    ok: true,
    todos: rows.map((t) => ({ ...t, completed: Boolean(t.completed) })),
  });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const body = CreateSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { ok: false, error: "Todo text required" },
      { status: 400 },
    );
  }

  const db = getDb();
  const row = db
    .prepare(
      `
      INSERT INTO todos (user_id, text, completed, updated_at)
      VALUES (?, ?, 0, datetime('now'))
      RETURNING id, text, completed, created_at, updated_at
    `,
    )
    .get(user.id, body.data.text) as {
    id: number;
    text: string;
    completed: number;
    created_at: string;
    updated_at: string;
  };

  return NextResponse.json({
    ok: true,
    todo: { ...row, completed: Boolean(row.completed) },
  });
}

