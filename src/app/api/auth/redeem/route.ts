import { NextResponse } from "next/server";
import { redeemFiveDollarVoucher } from "@/lib/db";
import { getSessionUser } from "@/lib/user-auth";

export async function POST() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const result = await redeemFiveDollarVoucher(user.id);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json(result, { status: 201 });
}
