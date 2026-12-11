"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, ShoppingBag, Store, User } from "lucide-react";
import { useStore } from "./StoreProvider";

export function BottomNav() {
  const pathname = usePathname();
  const { cartCount, storeConfig } = useStore();
  const [spinning, setSpinning] = useState(false);

  const isCartActive = pathname.startsWith("/cart");
  const isHistoryActive = pathname.startsWith("/history");
  const isAccountActive = pathname.startsWith("/account");
  const isShopActive =
    pathname === "/" ||
    pathname.startsWith("/shop") ||
    pathname.startsWith("/product");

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
        {/* Shop */}
        <Link
          href="/shop"
          onClick={handleShopClick}
          aria-label="Shop"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: isShopActive ? "var(--accent)" : "var(--ink)",
            background: isShopActive ? "var(--accent-soft)" : "transparent",
          }}
        >
          <Store className="w-5 h-5" />
        </Link>

        {/* History */}
        <Link
          href="/history"
          aria-label="Order History"
          title="Order History"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: isHistoryActive ? "var(--accent)" : "var(--ink)",
            background: isHistoryActive ? "var(--accent-soft)" : "transparent",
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
          href="/cart"
          aria-label="Cart"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: isCartActive ? "var(--accent)" : "var(--ink)",
            background: isCartActive ? "var(--accent-soft)" : "transparent",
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
          href="/account"
          aria-label="Account"
          title="Account & Rewards"
          className="pressable relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            color: isAccountActive ? "var(--accent)" : "var(--ink)",
            background: isAccountActive ? "var(--accent-soft)" : "transparent",
          }}
        >
          <User className="w-5 h-5" />
        </Link>
      </div>
    </nav>
  );
}
