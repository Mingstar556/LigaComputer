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
import type { CartItem, Product, StoreConfig } from "@/lib/types";
import { SplashIntro } from "./SplashIntro";

export type PublicProduct = Omit<Product, "costPrice">;

interface ToastState {
  id: number;
  message: string;
}

interface StoreContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  products: PublicProduct[];
  storeConfig: StoreConfig;
  loadingStore: boolean;
  refreshStore: () => Promise<void>;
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

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch("/api/store", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        products: PublicProduct[];
        storeConfig: StoreConfig;
      };
      setProducts(shuffleProducts(data.products));
      setStoreConfig(data.storeConfig);
      if (
        typeof localStorage !== "undefined" &&
        !localStorage.getItem(THEME_STORAGE_KEY)
      ) {
        applyTheme(data.storeConfig.defaultTheme);
      }
    } finally {
      setLoadingStore(false);
    }
  }, [applyTheme]);

  useEffect(() => {
    try {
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

    const onFocus = () => void refreshStore();
    window.addEventListener("focus", onFocus);
    const interval = setInterval(() => void refreshStore(), 15000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
  }, [applyTheme, refreshStore]);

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
      products,
      storeConfig,
      loadingStore,
      refreshStore,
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
      products,
      storeConfig,
      loadingStore,
      refreshStore,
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
