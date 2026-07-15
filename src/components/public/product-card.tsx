"use client";

import * as React from "react";
import Image from "next/image";
import {
  CheckCircle2,
  CircleDot,
  Cog,
  Fan,
  Flame,
  Package,
  Plus,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/stores/cart";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types";

/**
 * Stable sub-component (declared at module scope) that renders the right
 * Lucide icon based on the product's category slug. Declaring at module
 * scope and rendering concrete icons via switch avoids the
 * react-hooks/static-components rule that forbids creating component
 * references during render.
 */
function ProductCategoryGlyph({
  slug,
  className,
  strokeWidth = 1.5,
}: {
  slug?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  switch (slug) {
    case "mechanical-seal":
      return <CircleDot className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "industrial-pump":
      return <Fan className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "spare-part-mesin-industri":
      return <Cog className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "welding-alloys":
      return <Flame className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    default:
      return <Package className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}

interface ProductCardProps {
  product: Product;
  className?: string;
}

/**
 * Premium industrial product card.
 * - Industrial-card hover (lift + amber glow via CSS class).
 * - Image with category-aware Lucide icon fallback.
 * - Featured badge (amber, top-left) + category label (top-right).
 * - 2-line name + 2-line shortDescription + first 2 specs as chips.
 * - "Equivalent available" hint if brandEquivalent is set.
 * - "Tambah ke Inquiry" button → addItem + openCart + success toast.
 */
export function ProductCard({ product, className }: ProductCardProps) {
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);

  const specs = React.useMemo(
    () => (product.specs ?? []).slice(0, 2),
    [product.specs],
  );

  const handleAdd = () => {
    addItem({
      id: product.id,
      type: "product",
      name: product.name,
      slug: product.slug,
      image: product.image ?? null,
      shortDescription: product.shortDescription ?? null,
    });
    openCart();
    toast.success("Ditambahkan ke inquiry", {
      description: product.name,
    });
  };

  return (
    <article
      className={cn("industrial-card flex flex-col", className)}
      aria-labelledby={`product-${product.id}-title`}
    >
      {/* Image area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-muted">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
            <ProductCategoryGlyph
              slug={product.category?.slug}
              className="size-12 text-amber-accent/70"
            />
            <span className="text-2xl font-bold uppercase text-foreground/30">
              {product.name.charAt(0)}
            </span>
          </div>
        )}

        {/* Featured badge */}
        {product.featured ? (
          <Badge className="absolute left-3 top-3 gap-1 border-transparent bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] shadow-sm">
            <Star className="size-3" aria-hidden="true" />
            Featured
          </Badge>
        ) : null}

        {/* Category label */}
        {product.category?.name ? (
          <Badge
            variant="secondary"
            className="absolute right-3 top-3 max-w-[60%] truncate border border-border/60 bg-background/80 text-foreground backdrop-blur"
          >
            {product.category.name}
          </Badge>
        ) : null}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3
          id={`product-${product.id}-title`}
          className="line-clamp-2 text-base font-semibold leading-snug text-foreground"
        >
          {product.name}
        </h3>

        {product.shortDescription ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {product.shortDescription}
          </p>
        ) : null}

        {specs.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {specs.map((spec, i) => (
              <span
                key={`${spec.label}-${i}`}
                className="inline-flex items-center rounded border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {spec.label}:{" "}
                <span className="ml-1 truncate text-foreground">{spec.value}</span>
              </span>
            ))}
          </div>
        ) : null}

        {product.brandEquivalent ? (
          <p className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-amber-accent">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            Equivalent available
          </p>
        ) : null}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <Button
          type="button"
          onClick={handleAdd}
          size="sm"
          className="w-full"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah ke Inquiry
        </Button>
      </div>
    </article>
  );
}
