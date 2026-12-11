import { NextResponse } from "next/server";
import { findUserByContact } from "@/lib/db";
import {
  signUserToken,
  USER_COOKIE_NAME,
  verifyPassword,
} from "@/lib/user-auth";

export async function POST(req: Request) {
  let body: { contact?: string; password?: string };
  try {
    body = (await req.json()) as { contact?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const contact = body.contact?.trim().toLowerCase() || "";
  const password = body.password || "";
  if (!contact || !password) {
    return NextResponse.json(
      { error: "Phone/email and password are required." },
      { status: 400 },
    );
  }

  const user = await findUserByContact(contact);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid phone/email or password." },
      { status: 401 },
    );
  }

  const { passwordHash: _omit, ...safeUser } = user;
  const res = NextResponse.json({ user: safeUser });
  res.cookies.set(USER_COOKIE_NAME, signUserToken(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
