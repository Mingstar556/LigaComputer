"use client";

import React from "react";
import {
  Cpu,
  HardDrive,
  Headphones,
  KeyRound,
  Monitor,
  Printer,
  Search,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";
import type { Category } from "@/lib/types";

export type CategoryFilter = Category | "All" | "New";

const CATEGORY_ICONS: Record<
  Category,
  React.ComponentType<{ className?: string }>
> = {
  Accessories: Headphones,
  "Software licenses": KeyRound,
  "Network Sector": Wifi,
  Printer: Printer,
  PC: Monitor,
  "Computer part": Cpu,
};

export function SearchAndCategories({
  search,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  categories,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  activeCategory: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  categories: Category[];
}) {
  const tiles: Array<{
    id: CategoryFilter;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "All", label: "All", Icon: HardDrive },
    { id: "New", label: "New", Icon: Sparkles },
    ...categories.map((cat) => ({
      id: cat as CategoryFilter,
      label: cat,
      Icon: CATEGORY_ICONS[cat] || Cpu,
    })),
  ];

  return (
    <section aria-label="Search and categories" className="space-y-2.5">
      {/* Search bar directly on top of the 4-column rounded category grid */}
      <div
        className="surface-card rounded-full flex items-center gap-2.5 px-3.5 h-10 sm:h-11"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <Search className="w-4 h-4 shrink-0" style={{ color: "var(--accent)" }} />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search PC, RTX GPU, router, printer..."
          enterKeyHint="search"
          aria-label="Search products"
          className="w-full bg-transparent outline-none text-base font-medium placeholder:text-xs sm:placeholder:text-sm"
          style={{ color: "var(--ink)" }}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="pressable w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            style={{ background: "var(--surface)" }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 4-column rounded category buttons with icon/logo inside and label below */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        {tiles.map(({ id, label, Icon }) => {
          const active = activeCategory === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() =>
                onCategoryChange(active && id !== "All" ? "All" : id)
              }
              className="pressable flex flex-col items-center justify-start gap-1 py-1.5 px-1 rounded-2xl cursor-pointer transition-colors"
              style={{
                background: active ? "var(--accent-soft)" : "transparent",
              }}
            >
              <span
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border transition-transform"
                style={
                  active
                    ? {
                        background: "var(--accent-bg)",
                        color: "var(--accent-ink)",
                        borderColor: "transparent",
                        boxShadow: "var(--shadow-card)",
                      }
                    : {
                        background: "var(--surface-elevated)",
                        color: "var(--ink)",
                        borderColor: "var(--border)",
                        boxShadow: "var(--shadow-card)",
                      }
                }
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <span
                className="text-[10px] sm:text-xs font-bold leading-tight text-center line-clamp-1 w-full"
                style={{
                  color: active ? "var(--accent)" : "var(--ink)",
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
