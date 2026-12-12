import type { Order } from "./types";
import { formatKhr, formatUsd } from "./store-rules";

let cachedChatId: string | null = null;

async function resolveChatId(token: string): Promise<string | null> {
  if (process.env.TELEGRAM_CHAT_ID?.trim()) {
    return process.env.TELEGRAM_CHAT_ID.trim();
  }
  if (cachedChatId) return cachedChatId;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      result?: Array<{ message?: { chat?: { id?: number } } }>;
    };
    const updates = data.result || [];
    for (let i = updates.length - 1; i >= 0; i--) {
      const id = updates[i]?.message?.chat?.id;
      if (id !== undefined) {
        cachedChatId = String(id);
        return cachedChatId;
      }
    }
  } catch {
    // ignore network errors
  }
  return null;
}

export async function notifyAdminTelegram(order: Order): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return;

  const chatId = await resolveChatId(token);
  if (!chatId) return;

  const dateStr = new Date(order.createdAt).toLocaleString("en-US", {
    timeZone: "Asia/Phnom_Penh",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const itemLines = order.items
    .map(
      (i) =>
        `• ${i.quantity}x ${i.title} (${formatUsd(i.sellPrice * i.quantity)})`,
    )
    .join("\n");

  const caption = [
    `🛒 New Order: ${order.orderCode}`,
    `📅 Date: ${dateStr}`,
    `👤 Customer: ${order.customerName}`,
    order.phone ? `📱 Phone: ${order.phone}` : "",
    `📞 Telegram / Contact: ${order.telegramOrPhone}`,
    `📍 Address: ${order.address}, ${order.city}`,
    `💳 Payment: ${order.paymentMethod} (${order.status})`,
    ``,
    itemLines,
    order.discountUsd
      ? `🏷️ Discount (${order.discountCode || "Promo"}): -${formatUsd(order.discountUsd)}`
      : "",
    `💰 Total: ${formatUsd(order.totalUsd)} (${formatKhr(order.totalKhr)})`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: caption }),
    });

    for (const item of order.items) {
      if (!item.image) continue;
      if (item.image.startsWith("https://") || item.image.startsWith("http://")) {
        await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            photo: item.image,
            caption: `${item.quantity}x ${item.title} — ${formatUsd(item.sellPrice * item.quantity)}`,
          }),
        });
      } else if (item.image.startsWith("data:image/")) {
        const match = item.image.match(/^data:(image\/\w+);base64,(.+)$/);
        if (!match) continue;
        const buf = Buffer.from(match[2], "base64");
        const form = new FormData();
        form.append("chat_id", chatId);
        form.append("caption", `${item.quantity}x ${item.title} — ${formatUsd(item.sellPrice * item.quantity)}`);
        form.append("photo", new Blob([buf], { type: match[1] }), "product.jpg");
        await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
          method: "POST",
          body: form,
        });
      }
    }
  } catch {
    // never fail checkout if Telegram is unreachable
  }
}
