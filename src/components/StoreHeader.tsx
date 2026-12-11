"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones, Moon, Sun, User, WifiOff } from "lucide-react";
import { useStore } from "./StoreProvider";

export function StoreHeader() {
  const pathname = usePathname();
  const { storeConfig, theme, toggleTheme, user, isOnline } = useStore();

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/") return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      window.location.reload();
    }, 280);
  };

  return (
    <>
      {storeConfig.announcementEnabled && storeConfig.announcement && (
        <div
          className="w-full text-center text-[11px] sm:text-xs font-medium py-1.5 px-3 tracking-tight"
          style={{
            background: "var(--accent-bg)",
            color: "var(--accent-ink)",
          }}
        >
          {storeConfig.announcement}
        </div>
      )}
      <header
        className="sticky top-0 z-30 glass-chrome border-x-0 border-t-0"
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="flex items-center gap-2.5 min-w-0 pressable"
            aria-label="Liga computer home"
          >
            <img
              src="/images/liga-logo.jpg"
              alt="Liga computer logo"
              className="w-9 h-9 rounded-xl object-cover shrink-0 border"
              style={{
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-card)",
              }}
            />
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                {storeConfig.storeName}
              </div>
              <div
                className="text-[10px] sm:text-[11px] truncate"
                style={{ color: "var(--ink-muted)" }}
              >
                {storeConfig.tagline}
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isOnline && (
              <span
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500"
                title="Offline mode: browsing cached store"
              >
                <WifiOff className="w-3 h-3" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            <Link
              href="/account"
              className="pressable inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-xs font-semibold border"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
              aria-label="Account"
            >
              <User className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <span className="hidden sm:inline max-w-[84px] truncate">
                {user ? user.name : "Sign In"}
              </span>
            </Link>

            <Link
              href="/support"
              className="pressable inline-flex items-center gap-1.5 h-10 px-3 rounded-full text-xs font-semibold border"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
              aria-label="Customer service"
            >
              <Headphones className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <span className="hidden xs:inline sm:inline">Support</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="pressable inline-flex items-center justify-center w-10 h-10 rounded-full border cursor-pointer"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
              aria-label={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
              title={
                theme === "light"
                  ? "Dark Mode (Purple)"
                  : "Light Mode (Orange)"
              }
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-purple-300" />
              )}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
