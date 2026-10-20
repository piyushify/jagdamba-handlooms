"use client";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = { id: string; slug: string; name: string; price: number; image?: string; qty: number; max: number };

type Store = {
  lines: CartLine[]; wishlist: string[]; open: boolean;
  add: (item: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void; setOpen: (open: boolean) => void; toggleWish: (slug: string) => void;
};

export const useCart = create<Store>()(
  persist(
    (set) => ({
      lines: [], wishlist: [], open: false,
      add: (item, qty = 1) => set((s) => {
        if (item.max <= 0) return {};
        const have = s.lines.find((l) => l.id === item.id);
        if (!have) return { lines: [...s.lines, { ...item, qty: Math.min(qty, item.max) }], open: true };
        return { lines: s.lines.map((l) => l.id === item.id ? { ...l, ...item, qty: Math.min(l.qty + qty, item.max) } : l), open: true };
      }),
      setQty: (id, qty) => set((s) => ({
        lines: qty <= 0 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => l.id === id ? { ...l, qty: Math.min(qty, l.max) } : l),
      })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
      toggleWish: (slug) => set((s) => ({ wishlist: s.wishlist.includes(slug) ? s.wishlist.filter((x) => x !== slug) : [...s.wishlist, slug] })),
    }),
    { name: "jagdamba-store-v2", partialize: (s) => ({ lines: s.lines, wishlist: s.wishlist }) }
  )
);

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
