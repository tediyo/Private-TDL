import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";

export const SESSION_COOKIE = "tdl_session";

export type SafeUser = {
  id: number;
  email: string;
  name?: string | null;
};

function nowPlusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function toSqliteDateTime(d: Date) {
  // SQLite datetime('now') format: YYYY-MM-DD HH:MM:SS
  return d.toISOString().slice(0, 19).replace("T", " ");
}

export async function getSessionTokenFromCookies() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export function createUser(
  name: string,
  email: string,
  password: string,
): SafeUser {
  const db = getDb();
  const passwordHash = bcrypt.hashSync(password, 12);

  const stmt = db.prepare(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?) RETURNING id, name, email",
  );
  return stmt.get(name.trim(), email.toLowerCase(), passwordHash) as SafeUser;
}

export function verifyUser(email: string, password: string): SafeUser | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, email, password_hash FROM users WHERE email = ?")
    .get(email.toLowerCase()) as
    | { id: number; name: string | null; email: string; password_hash: string }
    | undefined;

  if (!row) return null;
  if (!bcrypt.compareSync(password, row.password_hash)) return null;
  return { id: row.id, name: row.name, email: row.email };
}

export function createSession(userId: number) {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expires = nowPlusDays(30);

  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  db.prepare(
    "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
  ).run(token, userId, toSqliteDateTime(expires));

  return { token, expires };
}

export function deleteSession(token: string) {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export async function getUserFromRequest(): Promise<SafeUser | null> {
  const token = await getSessionTokenFromCookies();
  if (!token) return null;

  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT u.id, u.name, u.email
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ?
        AND s.expires_at > datetime('now')
      LIMIT 1
    `,
    )
    .get(token) as SafeUser | undefined;

  return row ?? null;
}

