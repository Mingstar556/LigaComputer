"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, MapPin, Phone, QrCode, Send, Truck } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";

export default function SupportPage() {
  const router = useRouter();
  const { storeConfig } = useStore();
  const tgHandle = storeConfig.supportTelegram.replace(/^@/, "");

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />

      <main className="flex-1 w-full max-w-2xl mx-auto px-3 sm:px-6 pt-3 pb-28 space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="pressable inline-flex items-center gap-2 h-10 px-4 rounded-full border text-xs sm:text-sm font-bold cursor-pointer"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <h1 className="text-base sm:text-xl font-black">Customer Service</h1>
          <div className="w-16" />
        </div>

        <section
          className="surface-card rounded-3xl p-5 sm:p-6 space-y-4"
          style={{ boxShadow: "var(--shadow-float)" }}
        >
          <div className="flex items-center gap-3.5">
            <img
              src="/images/liga-logo.jpg"
              alt="Liga computer logo"
              className="w-14 h-14 rounded-2xl object-cover border"
              style={{ borderColor: "var(--border)" }}
            />
            <div>
              <h2 className="text-lg font-black">{storeConfig.storeName}</h2>
              <p className="text-xs sm:text-sm" style={{ color: "var(--ink-muted)" }}>
                Direct technician & sales support in Cambodia
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={`tel:${storeConfig.supportPhone}`}
              className="pressable surface-card rounded-2xl p-4 flex items-center gap-3"
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
              >
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  Call Hotline
                </div>
                <div className="text-base font-black">{storeConfig.supportPhone}</div>
              </div>
            </a>

            <a
              href={`https://t.me/${tgHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable accent-gradient-btn rounded-2xl p-4 flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs opacity-90">Telegram Official</div>
                <div className="text-base font-black">
                  {storeConfig.supportTelegram}
                </div>
              </div>
            </a>
          </div>

          <div
            className="rounded-2xl p-4 space-y-2.5 text-xs sm:text-sm border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex items-center gap-2 font-bold">
              <Clock className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <span>Hours: {storeConfig.supportHours}</span>
            </div>
            <div className="flex items-center gap-2 font-bold">
              <Truck className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <span>Phnom Penh: Same-day Cash on Delivery (COD) or KHQR</span>
            </div>
            <div className="flex items-center gap-2 font-bold">
              <QrCode className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <span>All Provinces: KHQR Bank Payment + Bus/Express Delivery</span>
            </div>
            <div className="flex items-center gap-2 font-bold">
              <MapPin className="w-4 h-4" style={{ color: "var(--accent)" }} />
              <span>Location: Phnom Penh, Cambodia</span>
            </div>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
