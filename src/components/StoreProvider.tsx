"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_DB } from "@/lib/seed";
import type { CartItem, Order, Product, StoreConfig, User } from "@/lib/types";
import { SplashIntro } from "./SplashIntro";

export type PublicProduct = Omit<Product, "costPrice">;
export type PublicUser = Omit<User, "passwordHash">;

export interface QueuedOrderPayload {
  localId: string;
  customerName: string;
  telegramOrPhone: string;
  city: string;
  address: string;
  paymentMethod: "COD" | "KHQR";
  discountCode?: string;
  items: Array<{ productId: string; quantity: number }>;
  createdAt: string;
}

interface ToastState {
  id: number;
  message: string;
}

interface StoreContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  isOnline: boolean;
  products: PublicProduct[];
  storeConfig: StoreConfig;
  loadingStore: boolean;
  refreshStore: () => Promise<void>;
  user: PublicUser | null;
  refreshUser: () => Promise<void>;
  logoutUser: () => Promise<void>;
  orderHistory: Order[];
  saveOrderToHistory: (order: Order) => void;
  queueOfflineOrder: (payload: Omit<QueuedOrderPayload, "localId" | "createdAt">) => QueuedOrderPayload;
  pendingOfflineCount: number;
  cart: CartItem[];
  cartCount: number;
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  toggleCartSelect: (productId: string) => void;
  setAllCartSelected: (selected: boolean) => void;
  removeCartItem: (productId: string) => void;
  removeSelectedFromCart: () => void;
  clearCart: () => void;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "liga_computer_cart_v1";
const THEME_STORAGE_KEY = "liga_computer_theme_v1";
const STORE_CACHE_KEY = "liga_store_cache_v1";
const HISTORY_CACHE_KEY = "liga_order_history_v1";
const OFFLINE_QUEUE_KEY = "liga_offline_orders_v1";

const DEFAULT_PUBLIC_PRODUCTS: PublicProduct[] = INITIAL_DB.products
  .filter((p) => p.active)
  .map(({ costPrice: _omit, ...rest }) => rest);

function shuffleProducts<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [products, setProducts] = useState<PublicProduct[]>(
    DEFAULT_PUBLIC_PRODUCTS,
  );
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(
    INITIAL_DB.storeConfig,
  );
  const [loadingStore, setLoadingStore] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);
  const [pendingOfflineCount, setPendingOfflineCount] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  const applyTheme = useCallback((next: "light" | "dark") => {
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
      const metas = document.querySelectorAll('meta[name="theme-color"]');
      metas.forEach((m) =>
        m.setAttribute("content", next === "dark" ? "#07070a" : "#ffffff"),
      );
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage failure
    }
  }, []);

  const lastStoreSnapshotRef = React.useRef<string>("");
  const hasShuffledOnceRef = React.useRef(false);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch("/api/store", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        products: PublicProduct[];
        storeConfig: StoreConfig;
      };
      const snapshot = JSON.stringify({
        products: data.products,
        storeConfig: data.storeConfig,
      });
      if (snapshot === lastStoreSnapshotRef.current) {
        return;
      }
      lastStoreSnapshotRef.current = snapshot;

      if (!hasShuffledOnceRef.current) {
        hasShuffledOnceRef.current = true;
        setProducts(shuffleProducts(data.products));
      } else {
        // Preserve current display order when background-syncing updates
        setProducts((prev) => {
          const byId = new Map(data.products.map((p) => [p.id, p]));
          const updated = prev
            .map((p) => byId.get(p.id))
            .filter((p): p is PublicProduct => Boolean(p));
          const existingIds = new Set(updated.map((p) => p.id));
          const added = data.products.filter((p) => !existingIds.has(p.id));
          return [...updated, ...added];
        });
      }
      setStoreConfig(data.storeConfig);
      try {
        localStorage.setItem(
          STORE_CACHE_KEY,
          JSON.stringify({ products: data.products, storeConfig: data.storeConfig }),
        );
      } catch {
        // ignore storage quota errors
      }
      if (
        typeof localStorage !== "undefined" &&
        !localStorage.getItem(THEME_STORAGE_KEY)
      ) {
        applyTheme(data.storeConfig.defaultTheme);
      }
    } catch {
      // keep cached/default store when offline
    } finally {
      setLoadingStore(false);
    }
  }, [applyTheme]);

  const saveOrderToHistory = useCallback((order: Order) => {
    setOrderHistory((prev) => {
      const next = [order, ...prev.filter((o) => o.id !== order.id)];
      try {
        localStorage.setItem(HISTORY_CACHE_KEY, JSON.stringify(next.slice(0, 50)));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { user: PublicUser | null };
      setUser(data.user);
      if (data.user) {
        const hRes = await fetch("/api/orders/history", { cache: "no-store" });
        if (hRes.ok) {
          const hData = (await hRes.json()) as { orders: Order[] };
          setOrderHistory((prev) => {
            const merged = [...hData.orders];
            for (const p of prev) {
              if (!merged.some((m) => m.id === p.id)) merged.push(p);
            }
            return merged;
          });
        }
      }
    } catch {
      // offline
    }
  }, []);

  const logoutUser = useCallback(async () => {
    await fetch("/api/auth/login", { method: "DELETE" }).catch(() => undefined);
    setUser(null);
    showToast("Signed out");
  }, [showToast]);

  const queueOfflineOrder = useCallback(
    (payload: Omit<QueuedOrderPayload, "localId" | "createdAt">) => {
      const entry: QueuedOrderPayload = {
        ...payload,
        localId: `off-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      try {
        const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
        const list = raw ? (JSON.parse(raw) as QueuedOrderPayload[]) : [];
        list.push(entry);
        localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(list));
        setPendingOfflineCount(list.length);
      } catch {
        // ignore
      }
      return entry;
    },
    [],
  );

  const syncOfflineOrders = useCallback(async () => {
    try {
      const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (!raw) return;
      const list = JSON.parse(raw) as QueuedOrderPayload[];
      if (!Array.isArray(list) || list.length === 0) return;

      const remaining: QueuedOrderPayload[] = [];
      let synced = 0;
      for (const item of list) {
        try {
          const res = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
          });
          if (res.ok) {
            const data = (await res.json()) as { order?: Order };
            if (data.order) saveOrderToHistory(data.order);
            synced += 1;
          } else {
            remaining.push(item);
          }
        } catch {
          remaining.push(item);
        }
      }
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
      setPendingOfflineCount(remaining.length);
      if (synced > 0) {
        showToast(`Synced ${synced} offline order${synced > 1 ? "s" : ""}`);
        void refreshStore();
      }
    } catch {
      // ignore
    }
  }, [refreshStore, saveOrderToHistory, showToast]);

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setIsOnline(navigator.onLine);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      }
    }
    try {
      const cachedStore = localStorage.getItem(STORE_CACHE_KEY);
      if (cachedStore) {
        const parsed = JSON.parse(cachedStore) as {
          products?: PublicProduct[];
          storeConfig?: StoreConfig;
        };
        if (parsed.products) setProducts(shuffleProducts(parsed.products));
        if (parsed.storeConfig) setStoreConfig(parsed.storeConfig);
      }
      const cachedHistory = localStorage.getItem(HISTORY_CACHE_KEY);
      if (cachedHistory) {
        const parsedH = JSON.parse(cachedHistory) as Order[];
        if (Array.isArray(parsedH)) setOrderHistory(parsedH);
      }
      const queued = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (queued) {
        const parsedQ = JSON.parse(queued) as QueuedOrderPayload[];
        if (Array.isArray(parsedQ)) setPendingOfflineCount(parsedQ.length);
      }
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        applyTheme(savedTheme);
      }
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore parse failure
    }
    setHydrated(true);
    void refreshStore();
    void refreshUser();

    const onOnline = () => {
      setIsOnline(true);
      void syncOfflineOrders();
      void refreshStore();
    };
    const onOffline = () => setIsOnline(false);
    const onFocus = () => void refreshStore();
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("focus", onFocus);
    const interval = setInterval(() => void refreshStore(), 15000);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
  }, [applyTheme, refreshStore, refreshUser, syncOfflineOrders]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage failure
    }
  }, [cart, hydrated]);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === "light" ? "dark" : "light");
  }, [applyTheme, theme]);

  const addToCart = useCallback(
    (productId: string, qty = 1) => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.stock <= 0) {
        showToast("Out of stock");
        return;
      }
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + qty);
          return prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: nextQty, selected: true }
              : item,
          );
        }
        return [
          ...prev,
          {
            productId,
            quantity: Math.min(product.stock, qty),
            selected: true,
          },
        ];
      });
      showToast(`Added ${product.title} to cart`);
    },
    [products, showToast],
  );

  const updateCartQty = useCallback(
    (productId: string, qty: number) => {
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? Math.max(1, product.stock) : 99;
      if (qty <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(maxStock, qty) }
            : item,
        ),
      );
    },
    [products],
  );

  const toggleCartSelect = useCallback((productId: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, selected: !item.selected }
          : item,
      ),
    );
  }, []);

  const setAllCartSelected = useCallback((selected: boolean) => {
    setCart((prev) => prev.map((item) => ({ ...item, selected })));
  }, []);

  const removeCartItem = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const removeSelectedFromCart = useCallback(() => {
    setCart((prev) => prev.filter((item) => !item.selected));
    showToast("Selected items removed");
  }, [showToast]);

  const clearCart = useCallback(() => {
    setCart([]);
    showToast("Cart cleared");
  }, [showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      theme,
      toggleTheme,
      isOnline,
      products,
      storeConfig,
      loadingStore,
      refreshStore,
      user,
      refreshUser,
      logoutUser,
      orderHistory,
      saveOrderToHistory,
      queueOfflineOrder,
      pendingOfflineCount,
      cart,
      cartCount,
      addToCart,
      updateCartQty,
      toggleCartSelect,
      setAllCartSelected,
      removeCartItem,
      removeSelectedFromCart,
      clearCart,
      showToast,
    }),
    [
      theme,
      toggleTheme,
      isOnline,
      products,
      storeConfig,
      loadingStore,
      refreshStore,
      user,
      refreshUser,
      logoutUser,
      orderHistory,
      saveOrderToHistory,
      queueOfflineOrder,
      pendingOfflineCount,
      cart,
      cartCount,
      addToCart,
      updateCartQty,
      toggleCartSelect,
      setAllCartSelected,
      removeCartItem,
      removeSelectedFromCart,
      clearCart,
      showToast,
    ],
  );

  return (
    <StoreContext.Provider value={value}>
      <SplashIntro />
      {children}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="toast-enter fixed left-1/2 bottom-24 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] truncate px-4 py-2.5 rounded-full text-xs font-semibold shadow-xl glass-chrome pointer-events-none"
          style={{
            color: "var(--ink)",
            boxShadow: "var(--shadow-float)",
          }}
        >
          {toast.message}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
