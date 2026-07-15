import * as React from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CartDrawer } from "@/components/layout/cart-drawer";

/**
 * Public layout wrapper.
 *
 * Sticky-footer behavior:
 *  - Outer wrapper is `min-h-screen flex flex-col bg-background`.
 *  - `<main>` is `flex-1` so it grows to fill available space.
 *  - `<SiteFooter>` already applies `mt-auto` internally; combined with
 *    the flex column wrapper, this guarantees the footer sticks to the
 *    viewport bottom on short pages and is pushed down naturally on long pages.
 *
 * `<CartDrawer />` is mounted once at the end so it can be opened from any
 * page via the Zustand cart store (`useCart.openCart()`).
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}
