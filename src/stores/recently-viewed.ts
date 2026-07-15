/**
 * Recently viewed products store (Zustand + persist to localStorage).
 * Tracks up to 10 recently viewed products for the "Dilihat Terakhir" section.
 */
"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface RecentlyViewedItem {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  shortDescription?: string | null;
  viewedAt: number; // timestamp
}

interface RecentlyViewedState {
  items: RecentlyViewedItem[];
  addView: (product: Omit<RecentlyViewedItem, "viewedAt">) => void;
  clear: () => void;
}

const MAX_ITEMS = 10;

export const useRecentlyViewed = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],

      addView: (product) => {
        set((state) => {
          // Remove duplicate if exists
          const filtered = state.items.filter((i) => i.id !== product.id);
          // Add to front with current timestamp
          const updated = [
            { ...product, viewedAt: Date.now() },
            ...filtered,
          ].slice(0, MAX_ITEMS);
          return { items: updated };
        });
      },

      clear: () => set({ items: [] }),
    }),
    {
      name: "duta-recently-viewed-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
    }
  )
);
