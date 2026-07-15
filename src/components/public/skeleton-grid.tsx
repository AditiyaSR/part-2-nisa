"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SkeletonGridProps {
  /** Number of skeleton cards to render. @default 6 */
  count?: number;
  /** Grid columns class. @default "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" */
  columns?: string;
  /** Card type — adjusts aspect ratio and skeleton shape. @default "product" */
  type?: "product" | "service";
  className?: string;
}

/**
 * Skeleton loading state for product and service grids.
 * Renders placeholder cards with shimmer animation that match
 * the layout of ProductCard / ServiceCard.
 */
export function SkeletonGrid({
  count = 6,
  columns = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  type = "product",
  className,
}: SkeletonGridProps) {
  return (
    <div className={cn("grid gap-5", columns, className)}>
      {Array.from({ length: count }).map((_, i) => (
        <article
          key={i}
          className="overflow-hidden rounded-lg border border-border bg-card"
        >
          {/* Image skeleton */}
          <div className="relative aspect-[4/3] w-full bg-muted">
            <div className="absolute inset-0 animate-shimmer" />
          </div>

          {/* Name skeleton */}
          <div className="p-4 pb-0">
            <div className="h-5 w-3/4 rounded bg-muted">
              <div className="h-full w-full animate-shimmer rounded" />
            </div>
          </div>

          {/* Description skeleton */}
          <div className="flex flex-col gap-2 p-4 pt-3">
            <div className="h-4 w-full rounded bg-muted">
              <div className="h-full w-full animate-shimmer rounded" />
            </div>
            <div className="h-4 w-2/3 rounded bg-muted">
              <div className="h-full w-full animate-shimmer rounded" />
            </div>

            {/* Spec chips skeleton */}
            {type === "product" ? (
              <div className="flex gap-1.5 pt-1">
                <div className="h-5 w-20 rounded bg-muted">
                  <div className="h-full w-full animate-shimmer rounded" />
                </div>
                <div className="h-5 w-24 rounded bg-muted">
                  <div className="h-full w-full animate-shimmer rounded" />
                </div>
              </div>
            ) : (
              <div className="h-4 w-28 rounded bg-muted">
                <div className="h-full w-full animate-shimmer rounded" />
              </div>
            )}
          </div>

          {/* Footer skeleton */}
          <div className="border-t border-border p-4">
            <div className="h-9 w-full rounded-md bg-muted">
              <div className="h-full w-full animate-shimmer rounded-md" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
