"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import {
  SearchAndCategories,
  type CategoryFilter,
} from "@/components/SearchAndCategories";
import { StoreFooter } from "@/components/StoreFooter";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { TaobaoShowcaseGrid } from "@/components/TaobaoShowcaseGrid";
import { effectivePrice } from "@/lib/store-rules";

type UseCaseFilter = "all" | "gaming" | "creator" | "office" | "network";
type BudgetFilter = "any" | "under250" | "mid" | "pro" | "instock";
type DeliveryMode = "phnom-penh" | "provinces";

const USE_CASES: Array<{ id: UseCaseFilter; label: string }> = [
  { id: "all", label: "All Gear" },
  { id: "gaming", label: "Gaming" },
  { id: "creator", label: "Creator / 3D" },
  { id: "office", label: "Office & Print" },
  { id: "network", label: "Network Setup" },
];

const BUDGET_FILTERS: Array<{ id: BudgetFilter; label: string }> = [
  { id: "any", label: "Any Budget" },
  { id: "under250", label: "Under $250" },
  { id: "mid", label: "$250–$800" },
  { id: "pro", label: "$800+" },
  { id: "instock", label: "In Stock Now" },
];

function matchesUseCase(
  useCase: UseCaseFilter,
  category: string,
  text: string,
): boolean {
  if (useCase === "all") return true;
  if (useCase === "gaming") {
    return (
      category === "PC" ||
      category === "Computer part" ||
      category === "Accessories" ||
      /rtx|gaming|180hz|keyboard|mouse|ryzen/i.test(text)
    );
  }
  if (useCase === "creator") {
    return (
      category === "PC" ||
      category === "Computer part" ||
      /3d|render|nvme|ddr5|4070|4080|workstation|mini pc/i.test(text)
    );
  }
  if (useCase === "office") {
    return (
      category === "Printer" ||
      category === "Software licenses" ||
      category === "Accessories" ||
      /office|windows|ecotank|laser|printer|license/i.test(text)
    );
  }
  if (useCase === "network") {
    return category === "Network Sector" || /wi-fi|router|switch|2\.5g/i.test(text);
  }
  return true;
}

export default function HomePage() {
  const { products, storeConfig, loadingStore } = useStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [useCase, setUseCase] = useState<UseCaseFilter>("all");
  const [budget, setBudget] = useState<BudgetFilter>("any");
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("phnom-penh");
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

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-enter]",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power3.out",
          stagger: 0.05,
          force3D: true,
          clearProps: "transform",
        },
      );
    }, hero);

    return () => ctx.revert();
  }, []);

  const hasActiveFinder = useCase !== "all" || budget !== "any";
  const hasAnyFilter = Boolean(search.trim()) || category !== "All" || hasActiveFinder;

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk =
        category === "All" ||
        category === "New" ||
        p.category === category;
      const haystack = `${p.title} ${p.category} ${p.specs} ${p.sku} ${p.description}`;
      const qOk = !q || haystack.toLowerCase().includes(q);
      const useOk = matchesUseCase(useCase, p.category, haystack);

      const price = effectivePrice(p);
      let budgetOk = true;
      if (budget === "under250") budgetOk = price < 250;
      else if (budget === "mid") budgetOk = price >= 250 && price <= 800;
      else if (budget === "pro") budgetOk = price > 800;
      else if (budget === "instock") budgetOk = p.stock > 0;

      return catOk && qOk && useOk && budgetOk;
    });
    if (category === "New") {
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    return list;
  }, [products, search, category, useCase, budget]);

  // Showcase 3x3 (9 items) by default on main page, or all matches when searching/filtering
  const showcaseProducts = useMemo(() => {
    if (hasAnyFilter) return filteredProducts;
    return filteredProducts.slice(0, 9);
  }, [filteredProducts, hasAnyFilter]);

  const scrollToShowcase = () => {
    const el = document.getElementById("showcase");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetAllFilters = () => {
    setSearch("");
    setCategory("All");
    setUseCase("all");
    setBudget("any");
  };

  const telegramHandle = storeConfig.supportTelegram.replace(/^@/, "");
  const khrRate = storeConfig.khqrExchangeRate.toLocaleString();

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />

      <main className="flex-1 w-full max-w-6xl mx-auto px-2.5 sm:px-6 pt-3 sm:pt-5 space-y-4 sm:space-y-5">
        {/* Search bar on top of rounded category buttons */}
        <SearchAndCategories
          search={search}
          onSearchChange={setSearch}
          activeCategory={category}
          onCategoryChange={setCategory}
          categories={storeConfig.enabledCategories}
        />

        {/* Hero Spotlight + Interactive Delivery & Warranty Trust Bar */}
        {!search.trim() && category === "All" && (
          <section
            ref={heroRef}
            className="surface-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 relative overflow-hidden space-y-4"
            style={{ boxShadow: "var(--shadow-float)" }}
          >
            <div className="relative z-10 flex flex-row items-center justify-between gap-3">
              <div className="max-w-xl space-y-1.5 sm:space-y-2">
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
                  className="text-lg sm:text-3xl font-black tracking-tight leading-tight"
                >
                  {storeConfig.heroTitle}
                </h1>

                <p
                  data-hero-enter
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {storeConfig.heroSubtitle}
                </p>

                <div
                  data-hero-enter
                  className="pt-1 flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={scrollToShowcase}
                    className="pressable accent-gradient-btn min-h-[44px] px-4 sm:px-5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{storeConfig.heroCta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={`https://t.me/${telegramHandle}`}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable min-h-[44px] px-3.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5"
                    style={{
                      background: "var(--surface)",
                      borderColor: "var(--border)",
                      color: "var(--ink)",
                    }}
                  >
                    <MessageCircle
                      className="w-3.5 h-3.5"
                      style={{ color: "var(--accent)" }}
                    />
                    <span>{storeConfig.supportTelegram}</span>
                  </a>
                </div>
              </div>

              <div
                data-hero-enter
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

            {/* Interactive Phnom Penh COD vs Provinces KHQR Delivery & Warranty Bar */}
            <div
              data-hero-enter
              className="rounded-2xl p-3 sm:p-3.5 border space-y-2.5"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex p-1 rounded-full border gap-1"
                  style={{
                    background: "var(--surface-elevated)",
                    borderColor: "var(--border)",
                  }}
                  role="tablist"
                  aria-label="Delivery region terms"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={deliveryMode === "phnom-penh"}
                    onClick={() => setDeliveryMode("phnom-penh")}
                    className={`pressable min-h-[36px] px-3 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      deliveryMode === "phnom-penh" ? "accent-gradient-btn" : ""
                    }`}
                    style={
                      deliveryMode === "phnom-penh"
                        ? undefined
                        : { color: "var(--ink-muted)" }
                    }
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Phnom Penh · COD</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={deliveryMode === "provinces"}
                    onClick={() => setDeliveryMode("provinces")}
                    className={`pressable min-h-[36px] px-3 rounded-full text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      deliveryMode === "provinces" ? "accent-gradient-btn" : ""
                    }`}
                    style={
                      deliveryMode === "provinces"
                        ? undefined
                        : { color: "var(--ink-muted)" }
                    }
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Provinces · KHQR</span>
                  </button>
                </div>

                <a
                  href={`tel:${storeConfig.supportPhone}`}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full"
                  style={{
                    color: "var(--accent)",
                    background: "var(--accent-soft)",
                  }}
                >
                  <Phone className="w-3 h-3" />
                  <span>{storeConfig.supportPhone}</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-3 text-[11px] sm:text-xs">
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: "var(--accent)" }}
                  />
                  <span>
                    {deliveryMode === "phnom-penh"
                      ? "Same-day courier · Cash on Delivery"
                      : "Express bus & courier · 1–2 days"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: "var(--accent)" }}
                  />
                  <span>
                    {deliveryMode === "phnom-penh"
                      ? `ABA / ACLEDA KHQR (${khrRate} KHR/$1)`
                      : `Prepaid KHQR · ${khrRate} KHR/$1`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: "var(--accent)" }}
                  />
                  <span>Local warranty · {storeConfig.supportHours}</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Interactive Hardware Finder */}
        <section
          aria-label="Interactive hardware finder"
          className="surface-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-extrabold tracking-tight">
                Find your setup
              </h2>
              <span
                className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                style={{
                  background: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "item" : "items"} ready
              </span>
            </div>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="pressable inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-full border cursor-pointer"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--ink)",
                }}
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {USE_CASES.map((item) => {
              const active = useCase === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setUseCase(item.id)}
                  aria-pressed={active}
                  className={`pressable min-h-[36px] px-3 rounded-full text-[11px] sm:text-xs font-bold border cursor-pointer transition-colors ${
                    active ? "accent-gradient-btn border-transparent" : ""
                  }`}
                  style={
                    active
                      ? undefined
                      : {
                          background: "var(--surface)",
                          borderColor: "var(--border)",
                          color: "var(--ink)",
                        }
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BUDGET_FILTERS.map((item) => {
              const active = budget === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBudget(item.id)}
                  aria-pressed={active}
                  className="pressable min-h-[34px] px-2.5 rounded-full text-[10.5px] sm:text-[11px] font-semibold border cursor-pointer transition-colors"
                  style={
                    active
                      ? {
                          background: "var(--accent-soft)",
                          borderColor: "var(--accent)",
                          color: "var(--accent)",
                        }
                      : {
                          background: "transparent",
                          borderColor: "var(--border)",
                          color: "var(--ink-muted)",
                        }
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3x3 Taobao-style Staggered Showcase */}
        <section id="showcase" className="space-y-3 scroll-mt-20">
          <TaobaoShowcaseGrid products={showcaseProducts} loading={loadingStore} />
        </section>
      </main>

      <StoreFooter />
      <BottomNav />
    </div>
  );
}
