"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, ShoppingBag, Store, User } from "lucide-react";
import { useStore } from "./StoreProvider";

type NavTab = "shop" | "history" | "cart" | "account";
const PILL_STORAGE_KEY = "liga_nav_pill_x";

export function BottomNav() {
  const pathname = usePathname();
  const { cartCount, storeConfig } = useStore();
  const [spinning, setSpinning] = useState(false);

  const tabRefs = useRef<Record<NavTab, HTMLAnchorElement | null>>({
    shop: null,
    history: null,
    cart: null,
    account: null,
  });

  const [pill, setPill] = useState<{
    x: number;
    w: number;
    ready: boolean;
    animate: boolean;
  }>({ x: 0, w: 40, ready: false, animate: false });

  const activeTab: NavTab | null = pathname.startsWith("/cart")
    ? "cart"
    : pathname.startsWith("/history")
      ? "history"
      : pathname.startsWith("/account")
        ? "account"
        : pathname === "/" ||
            pathname.startsWith("/shop") ||
            pathname.startsWith("/product")
          ? "shop"
          : null;

  useLayoutEffect(() => {
    if (!activeTab) return;
    const el = tabRefs.current[activeTab];
    if (!el) return;

    const targetX = el.offsetLeft;
    const targetW = el.offsetWidth;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let prevX: number | null = null;
    try {
      const raw = sessionStorage.getItem(PILL_STORAGE_KEY);
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed)) prevX = parsed;
      }
      sessionStorage.setItem(PILL_STORAGE_KEY, String(targetX));
    } catch {
      // ignore storage errors
    }

    if (!reducedMotion && prevX !== null && Math.abs(prevX - targetX) > 1) {
      setPill({ x: prevX, w: targetW, ready: true, animate: false });
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPill({ x: targetX, w: targetW, ready: true, animate: true });
        });
      });
      return () => cancelAnimationFrame(raf);
    }

    setPill({ x: targetX, w: targetW, ready: true, animate: !reducedMotion });
  }, [activeTab]);

  const glideToTab = (tab: NavTab) => {
    const el = tabRefs.current[tab];
    if (!el) return;
    const targetX = el.offsetLeft;
    const targetW = el.offsetWidth;
    try {
      sessionStorage.setItem(PILL_STORAGE_KEY, String(targetX));
    } catch {
      // ignore
    }
    setPill({ x: targetX, w: targetW, ready: true, animate: true });
  };

  const handleLogoRefresh = () => {
    setSpinning(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => {
        window.location.reload();
      }, 280);
    }
  };

  const handleShopClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    glideToTab("shop");
    if (pathname !== "/shop") return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      window.location.reload();
    }, 280);
  };

  return (
    <nav
      aria-label="Primary bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none flex justify-center px-3"
      style={{
        paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 10px)",
        transform: "translateZ(0)",
      }}
    >
      <div
        className="pointer-events-auto glass-chrome relative w-80 h-15 rounded-full px-3 flex items-center justify-between"
        style={{
          boxShadow: "var(--shadow-float)",
        }}
      >
        {/* Liquid moving active indicator */}
        {pill.ready && activeTab && (
          <span
            aria-hidden="true"
            className={`absolute left-0 top-1/2 -translate-y-1/2 h-10 rounded-full pointer-events-none ${
              pill.animate ? "liquid-nav-pill" : ""
            }`}
            style={{
              width: pill.w,
              transform: `translate3d(${pill.x}px, 0, 0)`,
              background: "var(--accent-soft)",
              border: "1px solid var(--accent)",
              boxShadow: "0 4px 14px -4px rgba(249, 115, 22, 0.35)",
            }}
          />
        )}

        {/* Shop */}
        <Link
          ref={(el) => {
            tabRefs.current.shop = el;
          }}
          href="/shop"
          onClick={handleShopClick}
          aria-label="Shop"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: activeTab === "shop" ? "var(--accent)" : "var(--ink)",
          }}
        >
          <Store className="w-5 h-5" />
        </Link>

        {/* History */}
        <Link
          ref={(el) => {
            tabRefs.current.history = el;
          }}
          href="/history"
          onClick={() => glideToTab("history")}
          aria-label="Order History"
          title="Order History"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: activeTab === "history" ? "var(--accent)" : "var(--ink)",
          }}
        >
          <History className="w-5 h-5" />
        </Link>

        {/* Middle: Shop Logo (refreshes the website on click) */}
        <button
          type="button"
          onClick={handleLogoRefresh}
          aria-label={`Refresh ${storeConfig.storeName}`}
          title="Refresh website"
          className="pressable relative z-10 -mt-4 w-14 h-14 rounded-full p-0.5 cursor-pointer flex items-center justify-center shrink-0"
          style={{
            background: "var(--accent-bg)",
            boxShadow: "var(--shadow-float)",
          }}
        >
          <img
            src="/images/liga-logo.jpg"
            alt="Liga computer logo"
            className={`w-full h-full rounded-full object-cover bg-white ${spinning ? "logo-spin-once" : ""}`}
          />
        </button>

        {/* Cart */}
        <Link
          ref={(el) => {
            tabRefs.current.cart = el;
          }}
          href="/cart"
          onClick={() => glideToTab("cart")}
          aria-label="Cart"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: activeTab === "cart" ? "var(--accent)" : "var(--ink)",
          }}
        >
          <span className="relative inline-flex">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span
                className="absolute -top-2 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full text-[9px] font-bold flex items-center justify-center"
                style={{
                  background: "var(--accent-bg)",
                  color: "var(--accent-ink)",
                }}
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </span>
        </Link>

        {/* Account */}
        <Link
          ref={(el) => {
            tabRefs.current.account = el;
          }}
          href="/account"
          onClick={() => glideToTab("account")}
          aria-label="Account"
          title="Account & Rewards"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: activeTab === "account" ? "var(--accent)" : "var(--ink)",
          }}
        >
          <User className="w-5 h-5" />
        </Link>
      </div>
    </nav>
  );
}
