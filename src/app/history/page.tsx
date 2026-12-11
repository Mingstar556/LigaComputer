"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, History, ShoppingBag } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { formatUsd } from "@/lib/store-rules";

export default function OrderHistoryPage() {
  const { orderHistory, pendingOfflineCount, user } = useStore();

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />

      <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-6 pt-3 pb-28 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/shop"
            className="pressable inline-flex items-center gap-2 h-10 px-4 rounded-full border text-xs sm:text-sm font-bold"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Shop</span>
          </Link>

          <h1 className="text-base sm:text-xl font-black inline-flex items-center gap-2">
            <History className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <span>Order History</span>
          </h1>

          <Link
            href="/account"
            className="pressable h-10 px-3.5 rounded-full border text-xs font-bold inline-flex items-center"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            {user ? user.name : "Sign In"}
          </Link>
        </div>

        {pendingOfflineCount > 0 && (
          <div className="rounded-2xl p-3 text-xs font-bold border border-amber-500/40 bg-amber-500/10 text-amber-500">
            {pendingOfflineCount} offline order{pendingOfflineCount > 1 ? "s" : ""} queued — will sync automatically when back online.
          </div>
        )}

        {orderHistory.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center space-y-4">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
            >
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold">No orders yet</h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
                Your placed orders and receipts will appear here.
              </p>
            </div>
            <Link
              href="/shop"
              className="pressable accent-gradient-btn inline-flex items-center justify-center h-11 px-6 rounded-full text-sm font-bold"
            >
              Browse Hardware
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orderHistory.map((ord) => (
              <div
                key={ord.id}
                className="surface-card rounded-3xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-black">{ord.orderCode}</div>
                    <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      {ord.city} · {ord.paymentMethod} ·{" "}
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{
                      background: "var(--accent-soft)",
                      color: "var(--accent)",
                    }}
                  >
                    {ord.status}
                  </span>
                </div>

                <div
                  className="rounded-2xl p-3 border text-xs space-y-2"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  {ord.items.map((item) => (
                    <div
                      key={`${ord.id}-${item.productId}`}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={item.image || "/products/pc-tower.svg"}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover border shrink-0"
                          style={{ borderColor: "var(--border)" }}
                        />
                        <div className="min-w-0">
                          <div className="font-bold truncate">{item.title}</div>
                          <div style={{ color: "var(--ink-muted)" }}>
                            Qty {item.quantity} × {formatUsd(item.sellPrice)}
                          </div>
                        </div>
                      </div>
                      <span className="font-bold shrink-0">
                        {formatUsd(item.sellPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {ord.discountUsd ? (
                    <div className="flex justify-between text-emerald-500 font-bold">
                      <span>Discount ({ord.discountCode || "Promo"})</span>
                      <span>−{formatUsd(ord.discountUsd)}</span>
                    </div>
                  ) : null}
                  <div
                    className="pt-2 border-t flex justify-between font-black"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span>Total</span>
                    <span className="accent-gradient-text">
                      {formatUsd(ord.totalUsd)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
