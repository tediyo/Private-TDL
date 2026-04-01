import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

const PatchSchema = z.object({
  text: z.string().trim().min(1).max(500).optional(),
  completed: z.boolean().optional(),
});

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const { id } = await params;
  const todoId = Number(id);
  if (!Number.isFinite(todoId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const body = PatchSchema.safeParse(await _req.json().catch(() => null));
  if (!body.success || (!("text" in body.data) && !("completed" in body.data))) {
    return NextResponse.json(
      { ok: false, error: "Nothing to update" },
      { status: 400 },
    );
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM todos WHERE id = ? AND user_id = ?")
    .get(todoId, user.id) as { id: number } | undefined;
  if (!existing) return NextResponse.json({ ok: false }, { status: 404 });

  if (typeof body.data.text === "string") {
    db.prepare(
      "UPDATE todos SET text = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?",
    ).run(body.data.text, todoId, user.id);
  }
  if (typeof body.data.completed === "boolean") {
    db.prepare(
      "UPDATE todos SET completed = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?",
    ).run(body.data.completed ? 1 : 0, todoId, user.id);
  }

  const row = db
    .prepare(
      "SELECT id, text, completed, created_at, updated_at FROM todos WHERE id = ? AND user_id = ?",
    )
    .get(todoId, user.id) as {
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

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const { id } = await params;
  const todoId = Number(id);
  if (!Number.isFinite(todoId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const db = getDb();
  const info = db
    .prepare("DELETE FROM todos WHERE id = ? AND user_id = ?")
    .run(todoId, user.id);

  if (info.changes === 0) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

