import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const db = await readDb();
  const product = db.products.find((p) => p.id === id && p.active);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  const { costPrice: _omit, ...publicProduct } = product;
  return NextResponse.json({ product: publicProduct });
}
