"use client";

import * as React from "react";
import Image from "next/image";
import {
  CheckCircle2,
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
 * Premium industrial service card — mirrors ProductCard pattern but for services.
 * - Icon fallback: Wrench (repair-maintenance) / Hammer (pembuatan-manufacturing).
 * - Featured badge + category label.
 * - Shows processSteps count ("X langkah proses") if available.
 * - "Tambah ke Inquiry" button with type="service".
 */
export function ServiceCard({ service, className }: ServiceCardProps) {
  const addItem = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);

  const processStepCount = React.useMemo(() => {
    const steps = service.processSteps ?? [];
    return steps.length;
  }, [service.processSteps]);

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
      className={cn("industrial-card flex flex-col", className)}
      aria-labelledby={`service-${service.id}-title`}
    >
      {/* Image area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-muted">
        {service.image ? (
          <Image
            src={service.image}
            alt={service.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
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

        {/* Featured badge */}
        {service.featured ? (
          <Badge className="absolute left-3 top-3 gap-1 border-transparent bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] shadow-sm">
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
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3
          id={`service-${service.id}-title`}
          className="line-clamp-2 text-base font-semibold leading-snug text-foreground"
        >
          {service.name}
        </h3>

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
