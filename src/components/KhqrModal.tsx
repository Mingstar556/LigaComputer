"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Copy, Send, X } from "lucide-react";
import { formatKhr, formatUsd } from "@/lib/store-rules";
import type { Order, StoreConfig } from "@/lib/types";

function buildQrModules(seedStr: string, size = 21): boolean[][] {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = border || inner;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      const inCenter = r >= 8 && r <= 12 && c >= 8 && c <= 12;
      if (inTopLeft || inTopRight || inBottomLeft || inCenter) continue;
      h ^= (r * 31 + c * 17) | 0;
      h = Math.imul(h, 16777619);
      grid[r][c] = (h >>> 0) % 2 === 0;
    }
  }
  return grid;
}

export function KhqrModal({
  order,
  storeConfig,
  onConfirmPaid,
  onClose,
}: {
  order: Order;
  storeConfig: StoreConfig;
  onConfirmPaid: () => void;
  onClose: () => void;
}) {
  const modules = useMemo(
    () => buildQrModules(`${order.orderCode}-${order.totalKhr}`),
    [order.orderCode, order.totalKhr],
  );
  const tgHandle = storeConfig.supportTelegram.replace(/^@/, "");

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(order.orderCode);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="khqr-modal-title"
    >
      <div
        className="modal-sheet-enter w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden surface-card"
        style={{
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          boxShadow: "var(--shadow-float)",
        }}
      >
        {/* Official-style KHQR red header */}
        <div className="bg-[#e1232e] text-white px-5 py-3.5 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-widest font-bold opacity-90">
              Bakong · Cambodia
            </div>
            <h2 id="khqr-modal-title" className="text-lg font-black tracking-tight">
              KHQR Bank Payment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close KHQR dialog"
            className="pressable w-9 h-9 rounded-full bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              {storeConfig.khqrMerchantName}
            </div>
            <div className="text-2xl font-black mt-0.5 accent-gradient-text">
              {formatUsd(order.totalUsd)}
            </div>
            <div className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>
              {formatKhr(order.totalKhr)}
            </div>
          </div>

          {/* Crisp QR Card */}
          <div className="mx-auto w-52 h-52 rounded-2xl bg-white p-3.5 shadow-lg border border-black/10 relative flex items-center justify-center">
            <svg viewBox="0 0 21 21" className="w-full h-full shape-rendering-crispEdges">
              {modules.map((row, r) =>
                row.map((on, c) =>
                  on ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width={1}
                      height={1}
                      fill="#0a0a0c"
                    />
                  ) : null,
                ),
              )}
            </svg>
            <div className="absolute w-9 h-9 rounded-lg bg-[#e1232e] text-white font-black text-[10px] flex items-center justify-center shadow">
              KHQR
            </div>
          </div>

          <div
            className="rounded-2xl p-3 text-xs flex items-center justify-between gap-2 border"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="min-w-0">
              <div style={{ color: "var(--ink-muted)" }}>Order Reference</div>
              <div className="font-bold truncate">{order.orderCode}</div>
              <div className="text-[11px] truncate" style={{ color: "var(--ink-muted)" }}>
                {storeConfig.khqrAccountId}
              </div>
            </div>
            <button
              type="button"
              onClick={copyRef}
              className="pressable h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
              style={{
                background: "var(--surface-elevated)",
                borderColor: "var(--border)",
              }}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onConfirmPaid}
              className="pressable accent-gradient-btn w-full h-12 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>I&apos;ve Paid · View Receipt</span>
            </button>

            <a
              href={`https://t.me/${tgHandle}?text=${encodeURIComponent(
                `Hello Liga computer, here is my KHQR payment for order ${order.orderCode} (${formatUsd(order.totalUsd)}).`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable w-full h-11 rounded-2xl text-xs font-bold border inline-flex items-center justify-center gap-2"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--ink)",
              }}
            >
              <Send className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
              <span>Send Payment Slip to {storeConfig.supportTelegram}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
