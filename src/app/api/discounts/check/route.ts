import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { code?: string };
  try {
    body = (await req.json()) as { code?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const code = body.code?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Enter a promo code." }, { status: 400 });
  }
  const db = await readDb();
  const match = (db.discounts || []).find(
    (d) => d.active && d.code.toUpperCase() === code,
  );
  if (!match) {
    return NextResponse.json(
      { error: "Invalid or expired promo code." },
      { status: 404 },
    );
  }
  return NextResponse.json({
    code: match.code,
    type: match.type,
    value: match.value,
  });
}
