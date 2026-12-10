"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Store } from "lucide-react";
import { useStore } from "./StoreProvider";

export function BottomNav() {
  const pathname = usePathname();
  const { cartCount, storeConfig } = useStore();
  const [spinning, setSpinning] = useState(false);

  const isCartActive = pathname.startsWith("/cart");
  const isShopActive = !isCartActive;

  const handleLogoRefresh = () => {
    setSpinning(true);
    setTimeout(() => {
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    }, 240);
  };

  return (
    <nav
      aria-label="Primary bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 pointer-events-none flex justify-center px-3"
      style={{
        paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 10px)",
      }}
    >
      <div
        className="pointer-events-auto glass-chrome relative w-full max-w-md h-15 rounded-full px-3 flex items-center justify-between overflow-visible"
        style={{
          boxShadow: "var(--shadow-float)",
        }}
      >
        {/* Moving liquid indicator */}
        <div
          aria-hidden="true"
          className="liquid-nav-pill absolute top-1.5 bottom-1.5 left-2 w-[calc(50%-36px)] rounded-full pointer-events-none"
          style={{
            background: "var(--accent-soft)",
            border: "1px solid var(--accent)",
            opacity: 0.9,
            transform: isCartActive
              ? "translateX(calc(100% + 56px))"
              : "translateX(0)",
          }}
        />

        {/* Left: Shop */}
        <Link
          href="/shop"
          className="pressable relative z-10 flex items-center gap-1.5 w-[calc(50%-32px)] h-11 px-3 rounded-full justify-center font-bold text-xs sm:text-sm transition-colors"
          style={{
            color: isShopActive ? "var(--accent)" : "var(--ink)",
          }}
        >
          <Store className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>Shop</span>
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

        {/* Right: Cart */}
        <Link
          href="/cart"
          className="pressable relative z-10 flex items-center gap-1.5 w-[calc(50%-32px)] h-11 px-3 rounded-full justify-center font-bold text-xs sm:text-sm transition-colors"
          style={{
            color: isCartActive ? "var(--accent)" : "var(--ink)",
          }}
        >
          <span className="relative inline-flex">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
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
          <span>Cart</span>
        </Link>
      </div>
    </nav>
  );
}
