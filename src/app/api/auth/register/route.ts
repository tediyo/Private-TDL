import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession, createUser, SESSION_COOKIE } from "@/lib/auth";

const BodySchema = z.object({
  name: z.string().trim().min(1).max(50),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const body = BodySchema.parse(await req.json());
    const user = createUser(body.name, body.email, body.password);
    const session = createSession(user.id);
    const res = NextResponse.json({ ok: true, user });
    res.cookies.set(SESSION_COOKIE, session.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: session.expires,
    });
    return res;
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Registration failed";
    // Unique constraint errors come through as generic errors; keep response simple.
    return NextResponse.json(
      { ok: false, error: message },
      { status: 400 },
    );
  }
}

