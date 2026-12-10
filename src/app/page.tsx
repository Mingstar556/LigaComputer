"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Sparkles, Truck } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import {
  SearchAndCategories,
  type CategoryFilter,
} from "@/components/SearchAndCategories";
import { StoreFooter } from "@/components/StoreFooter";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { TaobaoShowcaseGrid } from "@/components/TaobaoShowcaseGrid";

export default function HomePage() {
  const { products, storeConfig, loadingStore } = useStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-enter]",
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "transform",
        },
      );

      gsap.to("[data-hero-float]", {
        y: -6,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(hero, {
        y: -10,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, hero);

    return () => ctx.revert();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk =
        category === "All" ||
        category === "New" ||
        p.category === category;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.specs.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return catOk && qOk;
    });
    if (category === "New") {
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    return list;
  }, [products, search, category]);

  // Showcase 3x3 (9 items) by default on main page, or all matches when searching/filtering
  const showcaseProducts = useMemo(() => {
    if (search.trim() || category !== "All") return filteredProducts;
    return filteredProducts.slice(0, 9);
  }, [filteredProducts, search, category]);

  const scrollToShowcase = () => {
    const el = document.getElementById("showcase");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />

      <main className="flex-1 w-full max-w-6xl mx-auto px-2.5 sm:px-6 pt-3 sm:pt-5 space-y-5">
        {/* Search bar on top of rounded category buttons */}
        <SearchAndCategories
          search={search}
          onSearchChange={setSearch}
          activeCategory={category}
          onCategoryChange={setCategory}
          categories={storeConfig.enabledCategories}
        />

        {/* Compact Hero Spotlight */}
        {!search.trim() && category === "All" && (
          <section
            ref={heroRef}
            className="surface-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 relative overflow-hidden"
            style={{ boxShadow: "var(--shadow-float)" }}
          >
            <div className="relative z-10 flex flex-row items-center justify-between gap-3">
              <div className="max-w-xl space-y-1 sm:space-y-2">
                <div
                  data-hero-enter
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    background: "var(--accent-soft)",
                    color: "var(--accent)",
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{storeConfig.heroBadge}</span>
                </div>

                <h1
                  data-hero-enter
                  className="text-base sm:text-3xl font-black tracking-tight leading-tight"
                >
                  {storeConfig.heroTitle}
                </h1>

                <p
                  data-hero-enter
                  className="hidden sm:block text-xs sm:text-sm leading-relaxed"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {storeConfig.heroSubtitle}
                </p>

                <div
                  data-hero-enter
                  className="pt-0.5 flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={scrollToShowcase}
                    className="pressable accent-gradient-btn h-8 sm:h-10 px-3.5 sm:px-5 rounded-full text-[11px] sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{storeConfig.heroCta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div
                    className="hidden xs:inline-flex sm:inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border"
                    style={{
                      background: "var(--surface)",
                      borderColor: "var(--border)",
                      color: "var(--ink-muted)",
                    }}
                  >
                    <Truck className="w-3 h-3" style={{ color: "var(--accent)" }} />
                    <span>Phnom Penh COD · KHQR</span>
                  </div>
                </div>
              </div>

              <div
                data-hero-enter
                data-hero-float
                className="flex items-center justify-center shrink-0"
              >
                <div
                  className="w-16 h-16 sm:w-28 sm:h-28 rounded-2xl sm:rounded-3xl p-1"
                  style={{
                    background: "var(--accent-bg)",
                    boxShadow: "var(--shadow-float)",
                  }}
                >
                  <img
                    src="/images/liga-logo.jpg"
                    alt="Liga computer crest"
                    className="w-full h-full object-cover rounded-[14px] sm:rounded-[20px] bg-white"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3x3 Taobao-style Staggered Showcase */}
        <section id="showcase" className="space-y-3 scroll-mt-20">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-base sm:text-xl font-extrabold tracking-tight">
                {category === "All" ? "3×3 Hardware Showcase" : category}
              </h2>
              <p
                className="text-[11px] sm:text-xs"
                style={{ color: "var(--ink-muted)" }}
              >
                {showcaseProducts.length} item
                {showcaseProducts.length === 1 ? "" : "s"} · Tap +Cart or Buy Now
              </p>
            </div>

            <Link
              href="/shop"
              className="pressable inline-flex items-center gap-1 h-10 px-3.5 rounded-full text-xs font-bold border"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
            >
              <span>All {products.length}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <TaobaoShowcaseGrid products={showcaseProducts} loading={loadingStore} />
        </section>
      </main>

      <StoreFooter />
      <BottomNav />
    </div>
  );
}
