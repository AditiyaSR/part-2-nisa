"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Hammer,
  ListChecks,
  Plus,
  Star,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/stores/cart";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Service } from "@/types";

/**
 * Stable sub-component (declared at module scope) that renders the right
 * Lucide icon based on the service's category slug. Declaring at module
 * scope and rendering concrete icons via switch avoids the
 * react-hooks/static-components rule that forbids creating component
 * references during render.
 */
function ServiceCategoryGlyph({
  slug,
  className,
  strokeWidth = 1.5,
}: {
  slug?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  switch (slug) {
    case "repair-maintenance":
      return <Wrench className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "pembuatan-manufacturing":
      return <Hammer className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    default:
      return <Wrench className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}

interface ServiceCardProps {
  service: Service;
  className?: string;
}

/**
 * Premium industrial service card — enhanced with:
 * - Amber glow on hover border
 * - Image zoom with slight rotation on hover
 * - Shimmer sweep on first render
 * - Quick view eye icon on hover (top-right)
 * - Animated amber bottom border accent on hover
 * - Featured badge with glow effect
 */
export function ServiceCard({ service, className }: ServiceCardProps) {
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);

  // Track first render for shimmer
  const [shimmerDone, setShimmerDone] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setShimmerDone(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  const processStepCount = React.useMemo(() => {
    const steps = service.processSteps ?? [];
    return steps.length;
  }, [service.processSteps]);

  const detailHref = `/services/${service.slug}`;

  const handleAdd = () => {
    addItem({
      id: service.id,
      type: "service",
      name: service.name,
      slug: service.slug,
      image: service.image ?? null,
      shortDescription: service.shortDescription ?? null,
    });
    openCart();
    toast.success("Ditambahkan ke inquiry", {
      description: service.name,
    });
  };

  return (
    <article
      className={cn(
        "industrial-card amber-glow-hover shimmer-sweep group relative flex flex-col overflow-hidden",
        shimmerDone && "shimmer-done",
        className,
      )}
      aria-labelledby={`service-${service.id}-title`}
    >
      {/* ===== Animated bottom border accent (amber, left→right on hover) ===== */}
      <div
        className="absolute bottom-0 left-0 right-0 z-10 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[var(--accent-amber)] via-[var(--accent-amber)]/80 to-[var(--accent-amber)]/40 transition-transform duration-500 ease-out group-hover:scale-x-100"
        aria-hidden="true"
      />

      {/* ===== Linked block: image + name ===== */}
      <Link
        href={detailHref}
        aria-label={service.name}
        className="flex flex-col"
      >
        {/* Image area */}
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-muted">
          {service.image ? (
            <motion.div
              className="absolute inset-0"
              whileHover={{ scale: 1.08, rotate: 0.5 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Image
                src={service.image}
                alt={service.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover"
              />
            </motion.div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
              <ServiceCategoryGlyph
                slug={service.category?.slug}
                className="size-12 text-amber-accent/70"
              />
              <span className="text-2xl font-bold uppercase text-foreground/30">
                {service.name.charAt(0)}
              </span>
            </div>
          )}

          {/* Featured badge — with glow effect */}
          {service.featured ? (
            <Badge className="absolute left-3 top-3 gap-1 border-transparent bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] shadow-sm animate-pulse-glow">
              <Star className="size-3" aria-hidden="true" />
              Featured
            </Badge>
          ) : null}

          {/* Category label */}
          {service.category?.name ? (
            <Badge
              variant="secondary"
              className="absolute right-3 top-3 max-w-[60%] truncate border border-border/60 bg-background/80 text-foreground backdrop-blur"
            >
              {service.category.name}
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
            aria-label={`Lihat detail ${service.name}`}
            className="absolute right-3 top-3 z-20 flex size-8 items-center justify-center rounded-full border border-border/60 bg-background/90 text-foreground opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 hover:border-[var(--accent-amber)]/60 hover:text-amber-accent"
            onClick={(e) => e.stopPropagation()}
          >
            <Eye className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Name (also part of the link) */}
        <div className="p-4 pb-0">
          <h3
            id={`service-${service.id}-title`}
            className="line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-amber-accent"
          >
            {service.name}
          </h3>
        </div>
      </Link>

      {/* ===== Non-linked body: description / process step hint ===== */}
      <div className="flex flex-1 flex-col gap-3 p-4 pt-3">
        {service.shortDescription ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {service.shortDescription}
          </p>
        ) : null}

        {processStepCount > 0 ? (
          <p className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-amber-accent">
            <ListChecks className="size-3.5" aria-hidden="true" />
            {processStepCount} langkah proses
          </p>
        ) : (
          <p className="mt-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            Layanan tersedia
          </p>
        )}
      </div>

      {/* ===== Independent footer: Add to Inquiry button ===== */}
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
