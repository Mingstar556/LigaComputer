import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  const publicProducts = db.products
    .filter((p) => p.active)
    .map(({ costPrice: _omit, ...rest }) => rest);

  return NextResponse.json(
    {
      storeConfig: db.storeConfig,
      products: publicProducts,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}
