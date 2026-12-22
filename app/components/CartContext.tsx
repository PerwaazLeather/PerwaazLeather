"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { MAX_QTY } from "@/lib/cart";

export { MAX_QTY };

type CartContextValue = {
  items: Record<string, number>;
  count: number;
  /** false until the saved cart has been read from the browser */
  ready: boolean;
  /** Goes up by one each time something is added; the cart icons animate when it changes. */
  bump: number;
  /** `key` is the product slug, or slug~colour (see cartKey in lib/cart.ts). */
  add: (key: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "duzberry-cart";

const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.round(n)));

// Cart kept in the browser (localStorage).
/** `persist={false}` keeps the cart in memory only (used by the admin preview). */
export function CartProvider({ children, persist = true }: { children: ReactNode; persist?: boolean }) {
  const [items, setItems] = useState<Record<string, number>>({});
  const [ready, setReady] = useState(!persist);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (!persist) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after hydration
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // ignore broken storage
    }
    setReady(true);
  }, [persist]);

  useEffect(() => {
    if (ready && persist) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready, persist]);

  const count = Object.values(items).reduce((sum, n) => sum + n, 0);

  const value: CartContextValue = {
    items,
    count,
    ready,
    bump,
    add: (slug, qty = 1) => {
      setItems((prev) => ({ ...prev, [slug]: clamp((prev[slug] ?? 0) + qty) }));
      setBump((b) => b + 1);
    },
    setQty: (slug, qty) => setItems((prev) => ({ ...prev, [slug]: clamp(qty) })),
    remove: (slug) =>
      setItems((prev) => {
        const next = { ...prev };
        delete next[slug];
        return next;
      }),
    clear: () => setItems({}),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
