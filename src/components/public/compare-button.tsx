"use client";

import * as React from "react";
import { GitCompare } from "lucide-react";
import { toast } from "sonner";
import { useCompare } from "@/stores/compare";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";

interface CompareButtonProps {
  product: Product;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "icon";
  className?: string;
  label?: string;
  labelActive?: string;
}

/**
 * Toggle button to add/remove a product from the comparison list.
 * Max 3 products. Shows active state when product is already in comparison.
 */
export function CompareButton({
  product,
  variant = "outline",
  size = "sm",
  className,
  label = "Bandingkan",
  labelActive = "Dibandingkan",
}: CompareButtonProps) {
  const addItem = useCompare((s) => s.addItem);
  const removeItem = useCompare((s) => s.removeItem);
  const openCompare = useCompare((s) => s.openCompare);
  const hasItem = useCompare((s) => s.hasItem(product.id));
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = mounted && hasItem;

  const handleClick = () => {
    if (isActive) {
      removeItem(product.id);
      toast.info("Dihapus dari perbandingan", { description: product.name });
    } else {
      const result = addItem(product);
      if (result.success) {
        toast.success("Ditambahkan ke perbandingan", {
          description: product.name,
        });
        openCompare();
      } else {
        toast.error("Tidak dapat menambahkan", {
          description: result.reason,
        });
      }
    }
  };

  return (
    <Button
      type="button"
      variant={isActive ? "default" : variant}
      size={size}
      onClick={handleClick}
      className={cn(
        isActive &&
          "bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)]",
        className
      )}
      aria-pressed={isActive}
    >
      <GitCompare className="size-4" aria-hidden="true" />
      {size !== "icon" ? (
        <span className="hidden sm:inline">{isActive ? labelActive : label}</span>
      ) : null}
    </Button>
  );
}
