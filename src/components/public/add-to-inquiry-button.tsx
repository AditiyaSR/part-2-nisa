"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/stores/cart";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * Shape of an inquiry-able item — works for both `Product` and `Service`.
 * Mirrors the `CartItem` (minus `qty`) shape used by the cart store.
 */
export interface InquiryItem {
  id: string;
  type: "product" | "service";
  name: string;
  slug: string;
  image?: string | null;
  shortDescription?: string | null;
}

type ButtonProps = React.ComponentProps<typeof Button>;

interface AddToInquiryButtonProps
  extends Omit<ButtonProps, "onClick" | "type"> {
  item: InquiryItem;
  label?: string;
}

/**
 * Reusable "Tambah ke Inquiry" button — client component.
 *
 * Wraps the cart-store interaction (`addItem` + `openCart`) so that server
 * components (product/service detail pages) can drop in an inquiry action
 * without becoming client components themselves.
 *
 * On click:
 *  1. addItem(item) — Zustand store persists to localStorage.
 *  2. openCart() — slides the cart drawer in so the user sees the new line.
 *  3. sonner toast.success — "Ditambahkan ke inquiry" with the item name.
 */
export function AddToInquiryButton({
  item,
  label = "Tambah ke Inquiry",
  variant = "default",
  size = "default",
  className,
  ...props
}: AddToInquiryButtonProps) {
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);

  const handleClick = React.useCallback(() => {
    addItem({
      id: item.id,
      type: item.type,
      name: item.name,
      slug: item.slug,
      image: item.image ?? null,
      shortDescription: item.shortDescription ?? null,
    });
    openCart();
    toast.success("Ditambahkan ke inquiry", {
      description: item.name,
    });
  }, [addItem, openCart, item]);

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleClick}
      className={cn("gap-2", className)}
      {...props}
    >
      <Plus className="size-4" aria-hidden="true" />
      {label}
    </Button>
  );
}
