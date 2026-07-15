/**
 * Cart store (Zustand + persist to localStorage).
 * Keeps cart state alive while user browses. Used for WhatsApp inquiry checkout.
 * No payment, no fake gateway — pure inquiry list.
 */
"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (id: string, type: CartItem["type"]) => void;
  updateQty: (id: string, type: CartItem["type"], qty: number) => void;
  clear: () => void;
  count: () => number;
  totalQty: number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      totalQty: 0,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),
      addItem: (item, qty = 1) => {
        set((state) => {
          const existing = state.items.find(
            (i) => i.id === item.id && i.type === item.type
          );
          let items: CartItem[];
          if (existing) {
            items = state.items.map((i) =>
              i.id === item.id && i.type === item.type
                ? { ...i, qty: Math.min(999, i.qty + qty) }
                : i
            );
          } else {
            items = [...state.items, { ...item, qty: Math.min(999, qty) }];
          }
          return { items, totalQty: items.reduce((a, b) => a + b.qty, 0) };
        });
      },
      removeItem: (id, type) => {
        set((state) => {
          const items = state.items.filter(
            (i) => !(i.id === id && i.type === type)
          );
          return { items, totalQty: items.reduce((a, b) => a + b.qty, 0) };
        });
      },
      updateQty: (id, type, qty) => {
        if (qty < 1) {
          get().removeItem(id, type);
          return;
        }
        set((state) => {
          const items = state.items.map((i) =>
            i.id === id && i.type === type ? { ...i, qty: Math.min(999, qty) } : i
          );
          return { items, totalQty: items.reduce((a, b) => a + b.qty, 0) };
        });
      },
      clear: () => set({ items: [], totalQty: 0 }),
      count: () => get().items.reduce((a, b) => a + b.qty, 0),
    }),
    {
      name: "duta-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items, totalQty: s.totalQty }),
    }
  )
);
