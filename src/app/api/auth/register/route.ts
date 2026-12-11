import { NextResponse } from "next/server";
import { createUserRecord, findUserByContact } from "@/lib/db";
import {
  hashPassword,
  signUserToken,
  USER_COOKIE_NAME,
} from "@/lib/user-auth";

export async function POST(req: Request) {
  let body: {
    name?: string;
    contact?: string;
    password?: string;
    city?: string;
    address?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = body.name?.trim() || "";
  const contact = body.contact?.trim().toLowerCase() || "";
  const password = body.password || "";

  if (!name || !contact || password.length < 6) {
    return NextResponse.json(
      { error: "Name, phone/email, and password (6+ chars) are required." },
      { status: 400 },
    );
  }

  try {
    const existing = await findUserByContact(contact);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this phone/email already exists." },
        { status: 409 },
      );
    }

    const user = await createUserRecord({
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      contact,
      passwordHash: hashPassword(password),
      city: body.city?.trim() || "Phnom Penh",
      address: body.address?.trim() || "",
      createdAt: new Date().toISOString(),
    });

    const { passwordHash: _omit, ...safeUser } = user;
    const res = NextResponse.json({ user: safeUser }, { status: 201 });
    res.cookies.set(USER_COOKIE_NAME, signUserToken(user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create account.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
