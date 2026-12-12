"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Lock,
  MapPin,
  Phone,
  QrCode,
  Send,
  Truck,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { KhqrModal } from "@/components/KhqrModal";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { CAMBODIA_CITIES, isPhnomPenh } from "@/lib/cambodia";
import {
  allowedPaymentMethods,
  effectivePrice,
  formatKhr,
  formatUsd,
  resolvePaymentMethod,
} from "@/lib/store-rules";
import type { Order, PaymentMethod } from "@/lib/types";

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const buyNowId = searchParams.get("buyNow");
  const buyNowQty = Math.max(1, Number(searchParams.get("qty") || 1));

  const {
    cart,
    products,
    storeConfig,
    user,
    isOnline,
    removeCartItem,
    refreshStore,
    saveOrderToHistory,
    queueOfflineOrder,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [telegramOrPhone, setTelegramOrPhone] = useState("");
  const [city, setCity] = useState<string>("Phnom Penh");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [khqrOrder, setKhqrOrder] = useState<Order | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    type: "percent" | "fixed";
    value: number;
  } | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const phnomPenhSelected = isPhnomPenh(city);
  const availableMethods = allowedPaymentMethods(city);

  // Enforce Phnom Penh COD/KHQR vs Province KHQR-only rule dynamically
  useEffect(() => {
    setPaymentMethod((prev) => resolvePaymentMethod(city, prev));
  }, [city]);

  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.name || "");
    setTelegramOrPhone((prev) => prev || user.contact || "");
    setCity((prev) => (user.city && prev === "Phnom Penh" ? user.city : prev));
    setAddress((prev) => prev || user.address || "");
  }, [user]);

  const checkoutItems = useMemo(() => {
    if (buyNowId) {
      const product = products.find((p) => p.id === buyNowId);
      return product ? [{ product, quantity: buyNowQty }] : [];
    }
    return cart
      .filter((i) => i.selected)
      .map((i) => {
        const product = products.find((p) => p.id === i.productId);
        return product ? { product, quantity: i.quantity } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [buyNowId, buyNowQty, cart, products]);

  const subtotalUsd = checkoutItems.reduce(
    (sum, item) => sum + effectivePrice(item.product) * item.quantity,
    0,
  );
  const discountUsd = appliedPromo
    ? appliedPromo.type === "percent"
      ? Math.round(subtotalUsd * (appliedPromo.value / 100) * 100) / 100
      : Math.min(subtotalUsd, appliedPromo.value)
    : 0;
  const totalUsd = Math.max(0, Math.round((subtotalUsd - discountUsd) * 100) / 100);
  const totalKhr = Math.round((totalUsd * storeConfig.khqrExchangeRate) / 100) * 100;

  const handleApplyPromo = async () => {
    setPromoMsg(null);
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch("/api/discounts/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as {
        code?: string;
        type?: "percent" | "fixed";
        value?: number;
        error?: string;
      };
      if (!res.ok || !data.code || !data.type || !data.value) {
        setAppliedPromo(null);
        setPromoMsg(data.error || "Invalid promo code");
        return;
      }
      setAppliedPromo({ code: data.code, type: data.type, value: data.value });
      setPromoMsg(
        `Applied ${data.code}: ${data.type === "percent" ? `${data.value}% off` : `${formatUsd(data.value)} off`}`,
      );
    } catch {
      setPromoMsg("Could not verify promo code");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !telegramOrPhone.trim() || !address.trim()) {
      setError("Please fill in Name, Telegram/Phone, and Address.");
      return;
    }
    if (checkoutItems.length === 0) {
      setError("No items to checkout.");
      return;
    }

    const payload = {
      customerName,
      phone,
      telegramOrPhone,
      city,
      address,
      paymentMethod: resolvePaymentMethod(city, paymentMethod),
      discountCode: appliedPromo?.code,
      items: checkoutItems.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
      })),
    };

    const buildOfflineOrder = (): Order => ({
      id: `off-${Date.now()}`,
      orderCode: `OFFLINE-${String(Date.now()).slice(-5)}`,
      customerName,
      phone: phone || undefined,
      telegramOrPhone,
      city,
      address,
      paymentMethod: payload.paymentMethod,
      status: "Pending",
      items: checkoutItems.map((i) => ({
        productId: i.product.id,
        title: i.product.title,
        sku: i.product.sku,
        quantity: i.quantity,
        costPrice: 0,
        sellPrice: effectivePrice(i.product),
        image: i.product.image,
      })),
      discountCode: appliedPromo?.code,
      discountUsd: discountUsd > 0 ? discountUsd : undefined,
      totalUsd,
      totalKhr,
      totalCost: 0,
      createdAt: new Date().toISOString(),
    });

    setSubmitting(true);
    try {
      if (!isOnline) {
        queueOfflineOrder(payload);
        const offlineOrder = buildOfflineOrder();
        saveOrderToHistory(offlineOrder);
        if (!buyNowId) {
          checkoutItems.forEach((i) => removeCartItem(i.product.id));
        }
        setCompletedOrder(offlineOrder);
        return;
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Could not place order.");
        return;
      }

      saveOrderToHistory(data.order);
      if (!buyNowId) {
        checkoutItems.forEach((i) => removeCartItem(i.product.id));
      }
      await refreshStore();

      if (data.order.paymentMethod === "KHQR") {
        setKhqrOrder(data.order);
      } else {
        setCompletedOrder(data.order);
      }
    } catch {
      queueOfflineOrder(payload);
      const offlineOrder = buildOfflineOrder();
      saveOrderToHistory(offlineOrder);
      if (!buyNowId) {
        checkoutItems.forEach((i) => removeCartItem(i.product.id));
      }
      setCompletedOrder(offlineOrder);
    } finally {
      setSubmitting(false);
    }
  };

  const tgHandle = storeConfig.supportTelegram.replace(/^@/, "");

  if (completedOrder) {
    return (
      <main className="flex-1 w-full max-w-xl mx-auto px-3 sm:px-6 pt-5 pb-28 space-y-4">
        <div className="surface-card rounded-3xl p-6 text-center space-y-4">
          <div
            className="w-16 h-16 mx-auto rounded-full flex items-center justify-center"
            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
          >
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-widest accent-gradient-text">
              Order Received
            </div>
            <h1 className="text-2xl font-black mt-1">
              {completedOrder.orderCode}
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
              Thank you, {completedOrder.customerName}. Delivery to{" "}
              <strong>{completedOrder.city}</strong> via{" "}
              <strong>{completedOrder.paymentMethod}</strong>.
            </p>
          </div>

          <div
            className="rounded-2xl p-4 text-left text-xs space-y-2 border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex justify-between">
              <span style={{ color: "var(--ink-muted)" }}>Telegram / Phone</span>
              <span className="font-bold">{completedOrder.telegramOrPhone}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--ink-muted)" }}>Address</span>
              <span className="font-bold text-right">{completedOrder.address}</span>
            </div>

            {/* Ordered items with pictures */}
            <div
              className="pt-2 mt-1 border-t space-y-2"
              style={{ borderColor: "var(--border)" }}
            >
              {completedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-11 h-11 rounded-xl object-cover border shrink-0"
                      style={{
                        background: "var(--surface-elevated)",
                        borderColor: "var(--border)",
                      }}
                    />
                    <div className="min-w-0">
                      <div className="font-bold truncate">{item.title}</div>
                      <div style={{ color: "var(--ink-muted)" }}>
                        Qty {item.quantity} × {formatUsd(item.sellPrice)}
                      </div>
                    </div>
                  </div>
                  <div className="font-extrabold shrink-0">
                    {formatUsd(item.sellPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {completedOrder.discountUsd ? (
              <div className="flex justify-between text-emerald-500 font-bold">
                <span>Discount ({completedOrder.discountCode || "Promo"})</span>
                <span>−{formatUsd(completedOrder.discountUsd)}</span>
              </div>
            ) : null}

            <div
              className="pt-2 border-t flex justify-between"
              style={{ borderColor: "var(--border)" }}
            >
              <span style={{ color: "var(--ink-muted)" }}>Total</span>
              <span className="font-black text-sm accent-gradient-text">
                {formatUsd(completedOrder.totalUsd)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <a
              href={`https://t.me/${tgHandle}?text=${encodeURIComponent(
                `Hello Liga computer, I placed order ${completedOrder.orderCode} (${completedOrder.paymentMethod}).`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable accent-gradient-btn flex-1 h-12 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Chat {storeConfig.supportTelegram}</span>
            </a>

            <Link
              href="/shop"
              className="pressable h-12 px-5 rounded-2xl border text-sm font-bold inline-flex items-center justify-center"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-6 pt-3 pb-28 space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="pressable inline-flex items-center gap-2 h-10 px-4 rounded-full border text-xs sm:text-sm font-bold cursor-pointer"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <h1 className="text-base sm:text-xl font-black">Checkout</h1>
        <div className="w-16" />
      </div>

      {checkoutItems.length === 0 ? (
        <div className="surface-card rounded-3xl p-8 text-center space-y-4">
          <p className="text-sm font-bold">No items selected for checkout.</p>
          <Link
            href="/shop"
            className="pressable accent-gradient-btn inline-flex items-center justify-center h-11 px-6 rounded-full text-sm font-bold"
          >
            Go to Shop
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Order Items Summary */}
          <section className="surface-card rounded-3xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Order Summary ({checkoutItems.length} item
              {checkoutItems.length === 1 ? "" : "s"})
            </div>
            <div className="space-y-2.5">
              {checkoutItems.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 border"
                      style={{ borderColor: "var(--border)" }}
                    />
                    <div className="min-w-0">
                      <div className="font-bold truncate">{product.title}</div>
                      <div style={{ color: "var(--ink-muted)" }}>
                        Qty {quantity} × {formatUsd(effectivePrice(product))}
                      </div>
                    </div>
                  </div>
                  <div className="font-extrabold shrink-0">
                    {formatUsd(effectivePrice(product) * quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Promo / discount code"
                className="flex-1 h-10 px-3 rounded-xl border text-xs font-bold uppercase"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="pressable h-10 px-4 rounded-xl border text-xs font-bold cursor-pointer"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                Apply
              </button>
            </div>
            {promoMsg && (
              <div
                className="text-xs font-bold"
                style={{ color: appliedPromo ? "#16a34a" : "#ef4444" }}
              >
                {promoMsg}
              </div>
            )}
            {discountUsd > 0 && (
              <div className="flex justify-between text-xs font-bold text-emerald-500">
                <span>Promo ({appliedPromo?.code})</span>
                <span>−{formatUsd(discountUsd)}</span>
              </div>
            )}
            <div
              className="pt-3 border-t flex items-baseline justify-between"
              style={{ borderColor: "var(--border)" }}
            >
              <span className="text-sm font-bold">Total</span>
              <div className="text-right">
                <div className="text-xl font-black accent-gradient-text">
                  {formatUsd(totalUsd)}
                </div>
                <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  {formatKhr(totalKhr)}
                </div>
              </div>
            </div>
          </section>

          {/* Customer Delivery Details */}
          <section className="surface-card rounded-3xl p-4 sm:p-5 space-y-3.5">
            <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <MapPin className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <span>Delivery Information</span>
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="checkout-name" className="block text-xs font-bold">
                Name
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full h-11 px-3.5 rounded-xl border outline-none text-base"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-phone" className="block text-xs font-bold">
                Phone number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="012 345 678"
                className="w-full h-11 px-3.5 rounded-xl border outline-none text-base"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-contact" className="block text-xs font-bold">
                Telegram / Contact
              </label>
              <input
                id="checkout-contact"
                type="text"
                required
                value={telegramOrPhone}
                onChange={(e) => setTelegramOrPhone(e.target.value)}
                placeholder="012 345 678 or @username"
                className="w-full h-11 px-3.5 rounded-xl border outline-none text-base"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-city" className="block text-xs font-bold">
                City / Province (Cambodia)
              </label>
              <select
                id="checkout-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border outline-none text-base font-semibold"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                {CAMBODIA_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-address" className="block text-xs font-bold">
                Address
              </label>
              <textarea
                id="checkout-address"
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, Sangkat / Commune, Khan / District"
                className="w-full p-3.5 rounded-xl border outline-none text-base"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              />
            </div>
          </section>

          {/* Payment Method: COD (Phnom Penh only) vs KHQR (Always) */}
          <section className="surface-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                <Truck className="w-4 h-4" style={{ color: "var(--accent)" }} />
                <span>Payment Option</span>
              </h2>
              <span
                className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                style={{
                  background: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                {phnomPenhSelected ? "Phnom Penh: COD or KHQR" : `${city}: KHQR Only`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Cash on Delivery */}
              <button
                type="button"
                disabled={!availableMethods.includes("COD")}
                onClick={() => setPaymentMethod("COD")}
                className="pressable text-left rounded-2xl p-3.5 border transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  background:
                    paymentMethod === "COD" && phnomPenhSelected
                      ? "var(--accent-soft)"
                      : "var(--surface)",
                  borderColor:
                    paymentMethod === "COD" && phnomPenhSelected
                      ? "var(--accent)"
                      : "var(--border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                    <Banknote className="w-4 h-4" style={{ color: "var(--accent)" }} />
                    <span>Cash on Delivery (COD)</span>
                  </span>
                  {!phnomPenhSelected && <Lock className="w-4 h-4 text-red-500" />}
                </div>
                <p className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
                  {phnomPenhSelected
                    ? "Pay cash when our rider delivers in Phnom Penh."
                    : "Locked outside Phnom Penh. Please use KHQR."}
                </p>
              </button>

              {/* KHQR Pay by Bank */}
              <button
                type="button"
                onClick={() => setPaymentMethod("KHQR")}
                className="pressable text-left rounded-2xl p-3.5 border transition-all cursor-pointer"
                style={{
                  background:
                    paymentMethod === "KHQR" ? "var(--accent-soft)" : "var(--surface)",
                  borderColor:
                    paymentMethod === "KHQR" ? "var(--accent)" : "var(--border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                    <QrCode className="w-4 h-4" style={{ color: "var(--accent)" }} />
                    <span>KHQR (Pay by Bank)</span>
                  </span>
                </div>
                <p className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
                  Scan ABA / ACLEDA / Bakong KHQR for Phnom Penh & all provinces.
                </p>
              </button>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="rounded-2xl p-3.5 text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/30"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="pressable accent-gradient-btn w-full h-13 rounded-2xl text-sm sm:text-base font-extrabold cursor-pointer disabled:opacity-50"
          >
            {submitting
              ? "Processing order..."
              : paymentMethod === "KHQR"
                ? `Continue to KHQR · ${formatUsd(totalUsd)}`
                : `Place COD Order · ${formatUsd(totalUsd)}`}
          </button>

          <div
            className="text-center text-xs flex items-center justify-center gap-3 pt-1"
            style={{ color: "var(--ink-muted)" }}
          >
            <a href={`tel:${storeConfig.supportPhone}`} className="inline-flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              {storeConfig.supportPhone}
            </a>
            <span>·</span>
            <a
              href={`https://t.me/${tgHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              {storeConfig.supportTelegram}
            </a>
          </div>
        </form>
      )}

      {khqrOrder && (
        <KhqrModal
          order={khqrOrder}
          storeConfig={storeConfig}
          onConfirmPaid={() => {
            setCompletedOrder({ ...khqrOrder, status: "Paid" });
            setKhqrOrder(null);
          }}
          onClose={() => {
            setCompletedOrder(khqrOrder);
            setKhqrOrder(null);
          }}
        />
      )}
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />
      <Suspense fallback={<div className="p-6 text-center text-sm">Loading checkout...</div>}>
        <CheckoutInner />
      </Suspense>
      <BottomNav />
    </div>
  );
}
