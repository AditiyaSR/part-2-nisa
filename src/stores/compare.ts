/**
 * Comparison store (Zustand + persist to localStorage).
 * Lets B2B buyers select up to 3 products to compare side-by-side.
 */
"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product } from "@/types";

interface CompareState {
  items: Product[];
  isOpen: boolean;
  maxItems: number;
  openCompare: () => void;
  closeCompare: () => void;
  toggleCompare: () => void;
  addItem: (product: Product) => { success: boolean; reason?: string };
  removeItem: (id: string) => void;
  clear: () => void;
  hasItem: (id: string) => boolean;
  count: number;
}

export const useCompare = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      maxItems: 3,
      count: 0,
      openCompare: () => set({ isOpen: true }),
      closeCompare: () => set({ isOpen: false }),
      toggleCompare: () => set((s) => ({ isOpen: !s.isOpen })),
      addItem: (product) => {
        const state = get();
        if (state.items.some((i) => i.id === product.id)) {
          return { success: false, reason: "Produk sudah ada di perbandingan" };
        }
        if (state.items.length >= state.maxItems) {
          return {
            success: false,
            reason: `Maksimal ${state.maxItems} produk untuk perbandingan`,
          };
        }
        set((s) => ({
          items: [...s.items, product],
          count: s.items.length + 1,
        }));
        return { success: true };
      },
      removeItem: (id) => {
        set((s) => {
          const items = s.items.filter((i) => i.id !== id);
          return { items, count: items.length };
        });
      },
      clear: () => set({ items: [], count: 0 }),
      hasItem: (id) => get().items.some((i) => i.id === id),
    }),
    {
      name: "duta-compare-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items, count: s.count }),
    }
  )
);
