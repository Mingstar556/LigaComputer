"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Plus, ShoppingCart } from "lucide-react";
import { effectivePrice, formatUsd } from "@/lib/store-rules";
import { type PublicProduct, useStore } from "./StoreProvider";

export function ProductCard({
  product,
  index,
  col = 1,
}: {
  product: PublicProduct;
  index: number;
  col?: 0 | 1 | 2;
}) {
  const router = useRouter();
  const { addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 600);
  };

  const aspectClass =
    product.aspectRatio === "tall"
      ? "aspect-[4/5]"
      : product.aspectRatio === "portrait"
        ? "aspect-[5/6]"
        : "aspect-square";

  const outOfStock = product.stock <= 0;

  return (
    <article
      data-product-card
      className="surface-card hover-lift rounded-2xl overflow-hidden flex flex-col justify-between transition-transform"
      data-index={index}
    >
      <Link
        href={`/product/${product.id}?from=${col}`}
        className="block group focus:outline-none"
      >
        <div
          className={`relative w-full ${aspectClass} overflow-hidden`}
          style={{ background: "var(--surface)" }}
        >
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover hover-zoom-img"
          />
          {product.badge && (
            <span
              className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-tight"
              style={{
                background: "var(--accent-bg)",
                color: "var(--accent-ink)",
                boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
              }}
            >
              {product.badge}
            </span>
          )}
          {product.discountPct ? (
            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black bg-emerald-500 text-white shadow">
              -{product.discountPct}%
            </span>
          ) : null}
          {outOfStock && (
            <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-[10px] font-bold text-white uppercase tracking-wider">
              Sold Out
            </div>
          )}
        </div>

        <div className="p-1.5 sm:p-2.5 pb-1">
          <div
            className="text-[8.5px] sm:text-[10px] font-semibold uppercase tracking-wide truncate"
            style={{ color: "var(--ink-muted)" }}
          >
            {product.category}
          </div>
          <h3 className="text-[10px] sm:text-xs font-bold leading-tight line-clamp-2 mt-0.5 min-h-[2.3em]">
            {product.title}
          </h3>
          <div className="mt-0.5 flex items-baseline justify-between gap-1">
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="text-[11px] sm:text-sm font-extrabold accent-gradient-text">
                {formatUsd(effectivePrice(product))}
              </span>
              {product.discountPct ? (
                <span
                  className="text-[9px] line-through truncate"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {formatUsd(product.sellPrice)}
                </span>
              ) : null}
            </div>
            <span
              className="text-[8.5px] sm:text-[10px] font-medium shrink-0"
              style={{ color: "var(--ink-muted)" }}
            >
              {outOfStock ? "0" : `${product.stock} in`}
            </span>
          </div>
        </div>
      </Link>

      {/* Two required buttons: 1) Cart icon with + sign, 2) Buy Now */}
      <div className="px-1.5 pb-1.5 sm:px-2.5 sm:pb-2.5 pt-0.5 flex items-center gap-1">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAdd}
          aria-label={`Add ${product.title} to cart`}
          title="Add to cart"
          className="pressable relative inline-flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-lg border shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          style={{
            background: justAdded ? "var(--accent-soft)" : "var(--surface)",
            borderColor: justAdded ? "var(--accent)" : "var(--border)",
            color: justAdded ? "var(--accent)" : "var(--ink)",
          }}
        >
          {justAdded ? (
            <Check className="w-3.5 h-3.5 stroke-[2.75]" />
          ) : (
            <>
              <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <Plus
                className="w-2 h-2 absolute top-0.5 right-0.5 stroke-[3]"
                style={{ color: "var(--accent)" }}
              />
            </>
          )}
        </button>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() => router.push(`/checkout?buyNow=${product.id}`)}
          className="pressable accent-gradient-btn flex-1 h-7 sm:h-9 px-1 sm:px-2.5 rounded-lg text-[9.5px] sm:text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
        >
          Buy Now
        </button>
      </div>
    </article>
  );
}
