import { NextResponse } from "next/server";
import {
  deleteSession,
  getSessionTokenFromCookies,
  SESSION_COOKIE,
} from "@/lib/auth";

export async function POST() {
  const token = await getSessionTokenFromCookies();
  if (token) deleteSession(token);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0),
  });
  return res;
}

