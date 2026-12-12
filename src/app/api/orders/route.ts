import { NextResponse } from "next/server";
import { CAMBODIA_CITIES } from "@/lib/cambodia";
import { addUserPoints, mutateDb } from "@/lib/db";
import { effectivePrice, resolvePaymentMethod, toKhr } from "@/lib/store-rules";
import { notifyAdminTelegram } from "@/lib/telegram";
import { getSessionUser } from "@/lib/user-auth";
import type { Order, OrderItem, PaymentMethod } from "@/lib/types";

interface OrderRequestBody {
  customerName?: string;
  phone?: string;
  telegramOrPhone?: string;
  city?: string;
  address?: string;
  paymentMethod?: PaymentMethod;
  discountCode?: string;
  items?: Array<{ productId: string; quantity: number }>;
}

export async function POST(req: Request) {
  let body: OrderRequestBody;
  try {
    body = (await req.json()) as OrderRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const customerName = body.customerName?.trim() || "";
  const phone = body.phone?.trim() || "";
  const telegramOrPhone = body.telegramOrPhone?.trim() || phone;
  const city = body.city?.trim() || "";
  const address = body.address?.trim() || "";
  const requestedPayment: PaymentMethod =
    body.paymentMethod === "COD" ? "COD" : "KHQR";
  const requestedItems = Array.isArray(body.items) ? body.items : [];

  if (!customerName || !telegramOrPhone || !city || !address) {
    return NextResponse.json(
      { error: "Name, Telegram/Phone, City, and Address are required." },
      { status: 400 },
    );
  }
  if (!CAMBODIA_CITIES.includes(city as (typeof CAMBODIA_CITIES)[number])) {
    return NextResponse.json(
      { error: "Please select a valid Cambodia city/province." },
      { status: 400 },
    );
  }
  if (requestedItems.length === 0) {
    return NextResponse.json(
      { error: "No items selected for checkout." },
      { status: 400 },
    );
  }

  // Enforce Phnom Penh COD/KHQR vs outside Phnom Penh KHQR-only rule on server
  const finalPayment = resolvePaymentMethod(city, requestedPayment);
  const sessionUser = await getSessionUser().catch(() => null);

  let outcome:
    | { order: Order; status: 201 }
    | { error: string; status: 404 | 409 };
  try {
    outcome = await mutateDb((db) => {
      const orderItems: OrderItem[] = [];
      for (const reqItem of requestedItems) {
        const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 1));
        const product = db.products.find(
          (p) => p.id === reqItem.productId && p.active,
        );
        if (!product) {
          return { error: "One or more products are unavailable.", status: 404 as const };
        }
        if (product.stock < qty) {
          return {
            error: `Insufficient stock for ${product.title} (${product.stock} left).`,
            status: 409 as const,
          };
        }
        orderItems.push({
          productId: product.id,
          title: product.title,
          sku: product.sku,
          quantity: qty,
          costPrice: product.costPrice,
          sellPrice: effectivePrice(product),
          image: product.image,
        });
      }

      const subtotalUsd = orderItems.reduce(
        (sum, item) => sum + item.sellPrice * item.quantity,
        0,
      );
      let discountUsd = 0;
      let appliedCode: string | undefined;
      const rawCode = body.discountCode?.trim().toUpperCase();
      if (rawCode) {
        const promo = (db.discounts || []).find(
          (d) => d.active && d.code.toUpperCase() === rawCode,
        );
        if (promo) {
          appliedCode = promo.code;
          discountUsd =
            promo.type === "percent"
              ? Math.round(subtotalUsd * (promo.value / 100) * 100) / 100
              : Math.min(subtotalUsd, promo.value);
        }
      }
      const totalUsd = Math.max(0, Math.round((subtotalUsd - discountUsd) * 100) / 100);
      const totalCost = orderItems.reduce(
        (sum, item) => sum + item.costPrice * item.quantity,
        0,
      );
      const totalKhr = toKhr(totalUsd, db.storeConfig.khqrExchangeRate);
      const order: Order = {
        id: `ord-${Date.now()}`,
        orderCode: `LIGA-${String(Date.now()).slice(-6)}`,
        userId: sessionUser?.id,
        customerName,
        phone: phone || undefined,
        telegramOrPhone,
        city,
        address,
        paymentMethod: finalPayment,
        status: "Pending",
        items: orderItems,
        discountCode: appliedCode,
        discountUsd: discountUsd > 0 ? discountUsd : undefined,
        stockDeducted: false,
        totalUsd,
        totalKhr,
        totalCost,
        createdAt: new Date().toISOString(),
      };
      db.orders.unshift(order);
      return { order, status: 201 as const };
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database error while placing order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  if ("error" in outcome) {
    return NextResponse.json(
      { error: outcome.error },
      { status: outcome.status },
    );
  }

  if (sessionUser?.id) {
    const earned = Math.max(1, Math.floor(outcome.order.totalUsd));
    await addUserPoints(sessionUser.id, earned).catch(() => undefined);
  }

  await notifyAdminTelegram(outcome.order).catch(() => undefined);

  const { totalCost: _omitTotalCost, items, ...publicRest } = outcome.order;
  const publicOrder = {
    ...publicRest,
    items: items.map(({ costPrice: _omitItemCost, ...rest }) => rest),
  };

  return NextResponse.json({ order: publicOrder }, { status: 201 });
}
