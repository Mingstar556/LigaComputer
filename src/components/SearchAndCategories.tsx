"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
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
  const gridRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
    ready: boolean;
  }>({ x: 0, y: 0, w: 0, h: 0, ready: false });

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

  useLayoutEffect(() => {
    const el = btnRefs.current[activeCategory];
    if (!el) return;
    setIndicator({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
      ready: true,
    });
  }, [activeCategory, categories.length]);

  return (
    <>
      {/* Sticky search bar directly below the sticky header */}
      <div
        className="sticky z-20 pt-0.5 pb-1"
        style={{ top: "calc(env(safe-area-inset-top, 0px) + 60px)" }}
      >
        <div
          className="surface-card rounded-full flex items-center gap-3 px-4 sm:px-5 h-12 sm:h-14"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <Search className="w-5 h-5 shrink-0" style={{ color: "var(--accent)" }} />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search PC, RTX GPU, router, printer, license..."
            enterKeyHint="search"
            aria-label="Search products"
            className="w-full bg-transparent outline-none text-base font-medium placeholder:text-sm"
            style={{ color: "var(--ink)" }}
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="pressable w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
              style={{ background: "var(--surface)" }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <section aria-label="Categories" className="space-y-3">
        {/* 4-column rounded category buttons with liquid moving indicator */}
      <div ref={gridRef} className="relative grid grid-cols-4 gap-1.5 sm:gap-2.5">
        {indicator.ready && (
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 rounded-2xl pointer-events-none"
            style={{
              width: indicator.w,
              height: indicator.h,
              transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
              background: "var(--accent-soft)",
              border: "1px solid var(--accent)",
              transition:
                "transform 380ms var(--ease-drawer), width 380ms var(--ease-drawer), height 380ms var(--ease-drawer)",
            }}
          />
        )}

        {tiles.map(({ id, label, Icon }) => {
          const active = activeCategory === id;
          return (
            <button
              key={id}
              ref={(el) => {
                btnRefs.current[id] = el;
              }}
              type="button"
              onClick={() =>
                onCategoryChange(active && id !== "All" ? "All" : id)
              }
              className="pressable relative z-10 flex flex-col items-center justify-start gap-1 py-1.5 px-1 rounded-2xl cursor-pointer"
            >
              <span
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center border transition-all"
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
    </>
  );
}
