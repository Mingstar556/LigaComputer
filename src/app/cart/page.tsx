"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckSquare,
  Minus,
  Plus,
  ShoppingBag,
  Square,
  Trash2,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { effectivePrice, formatUsd } from "@/lib/store-rules";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    products,
    updateCartQty,
    toggleCartSelect,
    setAllCartSelected,
    removeCartItem,
    removeSelectedFromCart,
    clearCart,
  } = useStore();

  const resolvedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, products]);

  const selectedItems = resolvedItems.filter((i) => i.selected);
  const allSelected =
    resolvedItems.length > 0 && selectedItems.length === resolvedItems.length;

  const selectedTotal = selectedItems.reduce(
    (sum, item) => sum + effectivePrice(item.product) * item.quantity,
    0,
  );

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />

      <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-6 pt-3 pb-44 space-y-4">
        {/* Top bar with Back button + Bulk removal controls */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleBack}
            className="pressable inline-flex items-center gap-2 h-11 px-4 rounded-full border text-xs sm:text-sm font-bold cursor-pointer"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <h1 className="text-base sm:text-lg font-black tracking-tight">
            Your Cart ({resolvedItems.length})
          </h1>

          {resolvedItems.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="pressable h-11 px-3.5 rounded-full border text-xs font-bold text-red-500 inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove All</span>
            </button>
          ) : (
            <div className="w-16" />
          )}
        </div>

        {resolvedItems.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center space-y-4">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
            >
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold">Your cart is empty</h2>
              <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
                Tap the +Cart button on any Liga computer item to add it here.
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
          <>
            {/* Select all + Remove selected toolbar */}
            <div className="surface-card rounded-2xl p-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setAllCartSelected(!allSelected)}
                className="pressable inline-flex items-center gap-2 h-10 px-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
              >
                {allSelected ? (
                  <CheckSquare
                    className="w-5 h-5"
                    style={{ color: "var(--accent)" }}
                  />
                ) : (
                  <Square
                    className="w-5 h-5"
                    style={{ color: "var(--ink-muted)" }}
                  />
                )}
                <span>Select All ({resolvedItems.length})</span>
              </button>

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={removeSelectedFromCart}
                className="pressable h-10 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                <span>Remove Selected ({selectedItems.length})</span>
              </button>
            </div>

            {/* Cart item cards */}
            <div className="space-y-3">
              {resolvedItems.map((item) => (
                <div
                  key={item.productId}
                  className="surface-card rounded-2xl p-3 sm:p-4 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleCartSelect(item.productId)}
                    aria-label={`Select ${item.product.title}`}
                    className="pressable w-9 h-9 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    {item.selected ? (
                      <CheckSquare
                        className="w-5 h-5"
                        style={{ color: "var(--accent)" }}
                      />
                    ) : (
                      <Square
                        className="w-5 h-5"
                        style={{ color: "var(--ink-muted)" }}
                      />
                    )}
                  </button>

                  <Link
                    href={`/product/${item.productId}`}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border"
                    style={{
                      background: "var(--surface)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      href={`/product/${item.productId}`}
                      className="block text-xs sm:text-sm font-bold line-clamp-2"
                    >
                      {item.product.title}
                    </Link>
                    <div className="text-sm sm:text-base font-extrabold accent-gradient-text">
                      {formatUsd(effectivePrice(item.product) * item.quantity)}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div
                        className="inline-flex items-center rounded-full border p-0.5 gap-1"
                        style={{
                          background: "var(--surface)",
                          borderColor: "var(--border)",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.productId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="pressable w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.productId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="pressable w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCartItem(item.productId)}
                        aria-label={`Remove ${item.product.title}`}
                        className="pressable w-9 h-9 rounded-full flex items-center justify-center text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky checkout bar above bottom nav */}
            <div className="surface-card rounded-3xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                  Selected ({selectedItems.length} item
                  {selectedItems.length === 1 ? "" : "s"})
                </div>
                <div className="text-xl font-black accent-gradient-text">
                  {formatUsd(selectedTotal)}
                </div>
              </div>

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => router.push("/checkout")}
                className="pressable accent-gradient-btn h-12 px-6 rounded-2xl text-sm font-bold cursor-pointer disabled:opacity-40"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
