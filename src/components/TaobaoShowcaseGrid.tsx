"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PublicProduct } from "./StoreProvider";
import { ProductCard } from "./ProductCard";

gsap.registerPlugin(ScrollTrigger);

export function TaobaoShowcaseGrid({
  products,
  loading = false,
}: {
  products: PublicProduct[];
  loading?: boolean;
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Distribute items across 3 vertical masonry columns so mobile shows a true
  // 3x3 Taobao-style staggered showcase where column heights naturally misalign.
  const columns = useMemo(() => {
    const col0: Array<{ product: PublicProduct; index: number }> = [];
    const col1: Array<{ product: PublicProduct; index: number }> = [];
    const col2: Array<{ product: PublicProduct; index: number }> = [];
    products.forEach((product, index) => {
      if (index % 3 === 0) col0.push({ product, index });
      else if (index % 3 === 1) col1.push({ product, index });
      else col2.push({ product, index });
    });
    return [col0, col1, col2];
  }, [products]);

  useEffect(() => {
    const root = gridRef.current;
    if (!root) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-product-card]");
      if (cards.length === 0) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          ease: "power3.out",
          stagger: { amount: 0.18, from: "start" },
          force3D: true,
          clearProps: "transform",
        },
      );
    }, root);

    return () => ctx.revert();
  }, [products]);

  if (loading) {
    return (
      <div
        aria-label="Loading products"
        className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-5 items-start"
      >
        {[0, 1, 2].map((col) => (
          <div
            key={col}
            className={`flex flex-col gap-2 sm:gap-4 ${
              col === 1
                ? "taobao-col-middle"
                : col === 2
                  ? "taobao-col-right"
                  : ""
            }`}
          >
            {[0, 1, 2].map((row) => (
              <div
                key={`${col}-${row}`}
                className="surface-card rounded-2xl overflow-hidden p-1.5 sm:p-2.5 space-y-2"
              >
                <div className="w-full aspect-square rounded-xl skeleton-shimmer" />
                <div className="h-2.5 w-3/4 rounded-full skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded-full skeleton-shimmer" />
                <div className="flex gap-1">
                  <div className="w-7 h-7 rounded-lg skeleton-shimmer shrink-0" />
                  <div className="flex-1 h-7 rounded-lg skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div
        className="surface-card rounded-3xl p-8 text-center"
        style={{ color: "var(--ink-muted)" }}
      >
        <p className="text-sm font-semibold">No products match that filter.</p>
        <p className="text-xs mt-1">Try another search term or category.</p>
      </div>
    );
  }

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-5 items-start"
    >
      <div className="flex flex-col gap-2 sm:gap-4 md:gap-5">
        {columns[0].map(({ product, index }) => (
          <ProductCard key={product.id} product={product} index={index} col={0} />
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:gap-4 md:gap-5 taobao-col-middle">
        {columns[1].map(({ product, index }) => (
          <ProductCard key={product.id} product={product} index={index} col={1} />
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:gap-4 md:gap-5 taobao-col-right">
        {columns[2].map(({ product, index }) => (
          <ProductCard key={product.id} product={product} index={index} col={2} />
        ))}
      </div>
    </div>
  );
}
