"use client";

import { useEffect } from "react";
import { useRecentlyViewed } from "@/stores/recently-viewed";
import type { RecentlyViewedItem } from "@/stores/recently-viewed";

/**
 * Invisible component that records a product view in the recently viewed store.
 * Mount this on the product detail page — it calls addView() once on mount.
 */
export function RecordProductView({
  product,
}: {
  product: Omit<RecentlyViewedItem, "viewedAt">;
}) {
  const addView = useRecentlyViewed((s) => s.addView);

  useEffect(() => {
    addView(product);
     
  }, [product.id]);

  return null;
}
