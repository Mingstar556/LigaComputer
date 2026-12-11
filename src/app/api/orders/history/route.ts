import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { getSessionUser } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ orders: [] });
  }
  const db = await readDb();
  const mine = db.orders
    .filter(
      (o) =>
        o.userId === user.id ||
        o.telegramOrPhone.trim().toLowerCase() === user.contact.toLowerCase(),
    )
    .map(({ totalCost: _omitCost, items, ...rest }) => ({
      ...rest,
      items: items.map(({ costPrice: _omitItemCost, ...itemRest }) => itemRest),
    }));
  return NextResponse.json({ orders: mine });
}
