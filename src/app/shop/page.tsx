"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import {
  SearchAndCategories,
  type CategoryFilter,
} from "@/components/SearchAndCategories";
import { StoreFooter } from "@/components/StoreFooter";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { TaobaoShowcaseGrid } from "@/components/TaobaoShowcaseGrid";

function ShopCatalogInner() {
  const searchParams = useSearchParams();
  const initialCat = (searchParams.get("category") as CategoryFilter | null) || "All";
  const initialQuery = searchParams.get("q") || "";

  const { products, storeConfig, loadingStore } = useStore();
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>(initialCat);
  const [sortBy, setSortBy] = useState<"featured" | "new" | "price-asc" | "price-desc">(
    "featured",
  );

  const filtered = useMemo(() => {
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

    if (category === "New" || sortBy === "new") {
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.sellPrice - b.sellPrice);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.sellPrice - a.sellPrice);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, search, category, sortBy]);

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-2.5 sm:px-6 pt-3 sm:pt-5 space-y-4">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            Shop Catalog
          </h1>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Full {products.length}-item Liga computer inventory
          </p>
        </div>

        <label
          className="surface-card rounded-full h-10 px-3 inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          aria-label="Sort products"
        >
          <ArrowUpDown className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | "featured"
                  | "new"
                  | "price-asc"
                  | "price-desc",
              )
            }
            className="bg-transparent outline-none text-xs sm:text-sm font-bold cursor-pointer"
            style={{ color: "var(--ink)" }}
          >
            <option value="featured">Featured</option>
            <option value="new">New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </label>
      </div>

      <SearchAndCategories
        search={search}
        onSearchChange={setSearch}
        activeCategory={category}
        onCategoryChange={setCategory}
        categories={storeConfig.enabledCategories}
      />

      <TaobaoShowcaseGrid products={filtered} loading={loadingStore} />
    </main>
  );
}

export default function ShopPage() {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />
      <Suspense
        fallback={
          <div className="p-6 text-center text-sm">Loading catalog...</div>
        }
      >
        <ShopCatalogInner />
      </Suspense>
      <StoreFooter />
      <BottomNav />
    </div>
  );
}
