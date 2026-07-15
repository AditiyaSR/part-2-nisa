"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDot,
  Cog,
  Eye,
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
import { CompareButton } from "@/components/public/compare-button";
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
 * Premium industrial product card — enhanced with:
 * - Amber glow on hover border
 * - Image zoom with slight rotation on hover
 * - Shimmer sweep on first render
 * - Industrial-card hover (lift + amber glow via CSS class)
 * - Quick view eye icon on hover (top-right)
 * - Animated amber bottom border accent on hover
 * - Featured badge with glow effect
 */
export function ProductCard({ product, className }: ProductCardProps) {
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);

  // Track first render for shimmer
  const [shimmerDone, setShimmerDone] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setShimmerDone(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  const specs = React.useMemo(
    () => (product.specs ?? []).slice(0, 2),
    [product.specs],
  );

  const detailHref = `/products/${product.slug}`;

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
      className={cn(
        "industrial-card amber-glow-hover shimmer-sweep group relative flex flex-col overflow-hidden",
        shimmerDone && "shimmer-done",
        className,
      )}
      aria-labelledby={`product-${product.id}-title`}
    >
      {/* ===== Animated bottom border accent (amber, left→right on hover) ===== */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[var(--accent-amber)] via-[var(--accent-amber)]/80 to-[var(--accent-amber)]/40 transition-transform duration-500 ease-out group-hover:scale-x-100"
        aria-hidden="true"
      />

      {/* ===== Linked block: image + name ===== */}
      <Link
        href={detailHref}
        aria-label={product.name}
        className="flex flex-col"
      >
        {/* Image area */}
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-muted">
          {product.image ? (
            <motion.div
              className="absolute inset-0"
              whileHover={{ scale: 1.08, rotate: 0.5 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
              />
            </motion.div>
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

          {/* Featured badge — with glow effect */}
          {product.featured ? (
            <Badge className="absolute left-3 top-3 gap-1 border-transparent bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] shadow-sm animate-pulse-glow">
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

          {/* "Lihat detail" hover overlay */}
          <div
            className="absolute inset-0 flex items-center justify-center bg-primary/25 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100"
            aria-hidden="true"
          >
            <span className="inline-flex items-center gap-1.5 rounded-md bg-background/95 px-3 py-1.5 text-sm font-semibold text-foreground shadow-sm">
              Lihat detail
              <ArrowUpRight className="size-4 text-amber-accent" />
            </span>
          </div>

          {/* Quick view eye icon — appears on hover (top-right) */}
          <Link
            href={detailHref}
            aria-label={`Lihat detail ${product.name}`}
            className="absolute right-3 top-3 z-20 flex size-8 items-center justify-center rounded-full border border-border/60 bg-background/90 text-foreground opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 hover:border-[var(--accent-amber)]/60 hover:text-amber-accent"
            onClick={(e) => e.stopPropagation()}
          >
            <Eye className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Name (also part of the link) */}
        <div className="p-4 pb-0">
          <h3
            id={`product-${product.id}-title`}
            className="line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-amber-accent"
          >
            {product.name}
          </h3>
        </div>
      </Link>

      {/* ===== Non-linked body: description / specs / brand hint ===== */}
      <div className="flex flex-1 flex-col gap-3 p-4 pt-3">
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

      {/* ===== Independent footer: Add to Inquiry + Compare buttons ===== */}
      <div className="flex gap-2 border-t border-border p-4">
        <Button
          type="button"
          onClick={handleAdd}
          size="sm"
          className="flex-1"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Tambah ke Inquiry</span>
          <span className="sm:hidden">Inquiry</span>
        </Button>
        <CompareButton
          product={product}
          size="sm"
          variant="outline"
          label=""
          labelActive=""
          className="shrink-0"
        />
      </div>
    </article>
  );
}
