"use client";

import React, { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import {
  ArrowLeft,
  Minus,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { effectivePrice, formatKhr, formatUsd } from "@/lib/store-rules";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromCol = searchParams.get("from");
  const { products, storeConfig, addToCart } = useStore();
  const [qty, setQty] = useState(1);
  const containerRef = useRef<HTMLElement | null>(null);

  const getOffset = () => {
    if (fromCol === "0") return { x: -64, y: 0 };
    if (fromCol === "2") return { x: 64, y: 0 };
    return { x: 0, y: 54 };
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const { x, y } = getOffset();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, x, y },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform",
        },
      );
    }, el);
    return () => ctx.revert();
  }, [fromCol]);

  const handleAnimatedBack = () => {
    const el = containerRef.current;
    if (
      !el ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      router.back();
      return;
    }
    const { x, y } = getOffset();
    gsap.to(el, {
      opacity: 0,
      x,
      y,
      duration: 0.35,
      ease: "power2.in",
      force3D: true,
      onComplete: () => router.back(),
    });
  };

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="min-h-[100dvh] flex flex-col">
        <StoreHeader />
        <main className="flex-1 max-w-2xl mx-auto px-4 py-12 text-center space-y-4">
          <h1 className="text-xl font-extrabold">Product not found</h1>
          <Link
            href="/shop"
            className="pressable accent-gradient-btn inline-flex items-center gap-2 h-11 px-5 rounded-full text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </Link>
        </main>
        <BottomNav />
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const tgHandle = storeConfig.supportTelegram.replace(/^@/, "");

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />

      <main
        ref={containerRef}
        className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 pt-3 pb-28 space-y-5"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleAnimatedBack}
            className="pressable inline-flex items-center gap-2 h-10 px-4 rounded-full border text-xs sm:text-sm font-bold cursor-pointer"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-full border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--ink-muted)",
            }}
          >
            SKU: {product.sku}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <div
            className="surface-card rounded-3xl overflow-hidden aspect-square"
            style={{ boxShadow: "var(--shadow-float)" }}
          >
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="surface-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold"
                style={{
                  background: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                {product.category}
              </span>
              <span
                className="text-xs font-bold"
                style={{
                  color: outOfStock ? "#ef4444" : "#16a34a",
                }}
              >
                {outOfStock ? "Out of stock" : `${product.stock} in stock`}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black leading-tight">
              {product.title}
            </h1>

            <div>
              <div className="flex items-baseline gap-2.5">
                <div className="text-3xl font-black accent-gradient-text">
                  {formatUsd(effectivePrice(product))}
                </div>
                {product.discountPct ? (
                  <>
                    <span
                      className="text-sm line-through font-semibold"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {formatUsd(product.sellPrice)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-black bg-emerald-500/15 text-emerald-500">
                      -{product.discountPct}%
                    </span>
                  </>
                ) : null}
              </div>
              <div className="text-xs font-medium" style={{ color: "var(--ink-muted)" }}>
                ≈ {formatKhr(effectivePrice(product) * storeConfig.khqrExchangeRate)} (KHQR)
              </div>
            </div>

            <div
              className="rounded-2xl p-3.5 text-xs sm:text-sm space-y-1.5 border"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="font-bold">Key Specifications</div>
              <p style={{ color: "var(--ink-muted)" }}>{product.specs}</p>
            </div>

            {product.description && (
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                {product.description}
              </p>
            )}

            {/* Quantity selector */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                Quantity
              </span>
              <div
                className="inline-flex items-center rounded-full border p-1 gap-2"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="pressable w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="pressable w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Required dual action buttons */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product.id, qty)}
                className="pressable h-12 px-5 rounded-2xl border font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <span className="relative inline-flex">
                  <ShoppingCart className="w-4 h-4" />
                  <Plus
                    className="w-2.5 h-2.5 -mt-1 -ml-0.5 stroke-[3]"
                    style={{ color: "var(--accent)" }}
                  />
                </span>
                <span>Add</span>
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  router.push(`/checkout?buyNow=${product.id}&qty=${qty}`)
                }
                className="pressable accent-gradient-btn flex-1 h-12 rounded-2xl font-bold text-sm cursor-pointer disabled:opacity-40"
              >
                Buy Now · {formatUsd(product.sellPrice * qty)}
              </button>
            </div>

            <div
              className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
              style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" style={{ color: "var(--accent)" }} />
                <span>Local warranty · Phnom Penh COD</span>
              </span>
              <div className="flex items-center gap-3 font-bold">
                <a href={`tel:${storeConfig.supportPhone}`} className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  {storeConfig.supportPhone}
                </a>
                <a
                  href={`https://t.me/${tgHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1"
                  style={{ color: "var(--accent)" }}
                >
                  <Send className="w-3.5 h-3.5" />
                  {storeConfig.supportTelegram}
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
