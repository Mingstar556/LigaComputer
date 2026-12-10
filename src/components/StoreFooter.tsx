"use client";

import React from "react";
import Link from "next/link";
import { Phone, Send, ShieldCheck } from "lucide-react";
import { useStore } from "./StoreProvider";

export function StoreFooter() {
  const { storeConfig } = useStore();
  const tgHandle = storeConfig.supportTelegram.replace(/^@/, "");

  return (
    <footer
      className="mt-10 pb-28 px-3 sm:px-6 max-w-6xl mx-auto"
      aria-label="Customer Service and Store Information"
    >
      <div className="surface-card rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider accent-gradient-text">
            <ShieldCheck className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <span>Customer Service</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold mt-1">
            Need help choosing parts or checking stock?
          </h2>
          <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--ink-muted)" }}>
            {storeConfig.supportHours} · Phnom Penh COD & Nationwide KHQR
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`tel:${storeConfig.supportPhone}`}
            className="pressable inline-flex items-center gap-2 h-11 px-4 rounded-full text-xs sm:text-sm font-bold border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--ink)",
            }}
          >
            <Phone className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <span>{storeConfig.supportPhone}</span>
          </a>

          <a
            href={`https://t.me/${tgHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable accent-gradient-btn inline-flex items-center gap-2 h-11 px-4 rounded-full text-xs sm:text-sm font-bold"
          >
            <Send className="w-4 h-4" />
            <span>{storeConfig.supportTelegram}</span>
          </a>

          <Link
            href="/support"
            className="pressable inline-flex items-center h-11 px-4 rounded-full text-xs font-semibold border"
            style={{
              borderColor: "var(--border)",
              color: "var(--ink-muted)",
            }}
          >
            Service Info
          </Link>
        </div>
      </div>

      <p
        className="text-center text-[11px] mt-5"
        style={{ color: "var(--ink-muted)" }}
      >
        © {new Date().getFullYear()} {storeConfig.storeName} · Cambodia
      </p>
    </footer>
  );
}
