"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Gift, History, LogOut, Shield, UserPlus } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { StoreHeader } from "@/components/StoreHeader";
import { useStore } from "@/components/StoreProvider";
import { CAMBODIA_CITIES } from "@/lib/cambodia";

export default function AccountPage() {
  const { user, refreshUser, logoutUser, showToast } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Phnom Penh");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { contact, password }
          : { name, contact, password, city, address };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      await refreshUser();
      showToast(mode === "login" ? "Signed in" : "Account created");
    } catch {
      setError("Network error. You can still browse & queue orders offline.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <StoreHeader />

      <main className="flex-1 w-full max-w-md mx-auto px-3 sm:px-6 pt-4 pb-28 space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href="/shop"
            className="pressable inline-flex items-center gap-2 h-10 px-4 rounded-full border text-xs sm:text-sm font-bold"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Shop</span>
          </Link>
          <h1 className="text-base sm:text-xl font-black">Account</h1>
          <div className="w-14" />
        </div>

        {user ? (
          <div className="surface-card rounded-3xl p-6 space-y-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider accent-gradient-text">
                Signed In
              </div>
              <h2 className="text-xl font-black mt-1">{user.name}</h2>
              <p className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
                {user.contact} · {user.city || "Phnom Penh"}
              </p>
              {user.address && (
                <p className="text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  {user.address}
                </p>
              )}
            </div>

            <div className="rounded-2xl p-4 border space-y-2.5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: "var(--ink-muted)" }}>
                  Reward Points (1 pt / $1 spent)
                </span>
                <span className="text-lg font-black accent-gradient-text">
                  {user.points || 0} pts
                </span>
              </div>
              <button
                type="button"
                disabled={(user.points || 0) < 100 || loading}
                onClick={async () => {
                  setLoading(true);
                  try {
                    const res = await fetch("/api/auth/redeem", { method: "POST" });
                    const data = (await res.json()) as { code?: string; error?: string };
                    if (res.ok && data.code) {
                      await refreshUser();
                      showToast(`Redeemed $5 voucher: ${data.code}`);
                    } else {
                      showToast(data.error || "Need 100 points");
                    }
                  } finally {
                    setLoading(false);
                  }
                }}
                className="pressable accent-gradient-btn w-full h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
              >
                <Gift className="w-4 h-4" />
                <span>Redeem 100 pts → $5 Off Voucher</span>
              </button>

              {user.vouchers && user.vouchers.length > 0 && (
                <div className="pt-2 border-t space-y-1.5" style={{ borderColor: "var(--border)" }}>
                  <div className="text-[11px] font-bold" style={{ color: "var(--ink-muted)" }}>
                    Your $5 Vouchers (use at checkout)
                  </div>
                  {user.vouchers.map((v) => (
                    <div key={v.id} className="flex items-center justify-between text-xs font-bold">
                      <span className="accent-gradient-text">{v.code} (${v.value} off)</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(v.code).catch(() => undefined);
                          showToast(`Copied ${v.code}`);
                        }}
                        className="h-7 px-2.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              <Link
                href="/history"
                className="pressable accent-gradient-btn h-12 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <History className="w-4 h-4" />
                <span>View Order History</span>
              </Link>

              <button
                type="button"
                onClick={logoutUser}
                className="pressable h-11 rounded-2xl border text-xs font-bold text-red-500 inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="surface-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className="pressable h-10 rounded-xl text-xs font-bold border cursor-pointer"
                style={
                  mode === "login"
                    ? {
                        background: "var(--accent-bg)",
                        color: "var(--accent-ink)",
                        borderColor: "transparent",
                      }
                    : {
                        background: "var(--surface)",
                        borderColor: "var(--border)",
                      }
                }
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className="pressable h-10 rounded-xl text-xs font-bold border cursor-pointer"
                style={
                  mode === "register"
                    ? {
                        background: "var(--accent-bg)",
                        color: "var(--accent-ink)",
                        borderColor: "transparent",
                      }
                    : {
                        background: "var(--surface)",
                        borderColor: "var(--border)",
                      }
                }
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === "register" && (
                <label className="block space-y-1 text-xs font-bold">
                  <span>Full Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sok Dara"
                    className="w-full h-11 px-3 rounded-xl border font-medium"
                    style={{
                      background: "var(--surface)",
                      borderColor: "var(--border)",
                    }}
                  />
                </label>
              )}

              <label className="block space-y-1 text-xs font-bold">
                <span>Phone or Email</span>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="012 345 678 or email"
                  className="w-full h-11 px-3 rounded-xl border font-medium"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                />
              </label>

              <label className="block space-y-1 text-xs font-bold">
                <span>Password</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full h-11 px-3 rounded-xl border font-medium"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                />
              </label>

              {mode === "register" && (
                <>
                  <label className="block space-y-1 text-xs font-bold">
                    <span>City / Province</span>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border font-bold"
                      style={{
                        background: "var(--surface)",
                        borderColor: "var(--border)",
                      }}
                    >
                      {CAMBODIA_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-bold">
                    <span>Default Delivery Address</span>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street, Sangkat, Khan"
                      className="w-full h-11 px-3 rounded-xl border font-medium"
                      style={{
                        background: "var(--surface)",
                        borderColor: "var(--border)",
                      }}
                    />
                  </label>
                </>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl p-2.5 text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/30"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="pressable accent-gradient-btn w-full h-12 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {mode === "login" ? (
                  <Shield className="w-4 h-4" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>
                  {loading
                    ? "Please wait..."
                    : mode === "login"
                      ? "Sign In"
                      : "Create Account"}
                </span>
              </button>
            </form>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
