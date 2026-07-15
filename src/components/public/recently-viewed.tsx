"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Clock, Eye } from "lucide-react";
import { useRecentlyViewed } from "@/stores/recently-viewed";

/**
 * Recently viewed products section.
 * Shows a horizontal scrollable row of recently viewed product cards.
 * Only renders when there are items in the store.
 */
export function RecentlyViewed() {
  const { items, clear } = useRecentlyViewed();

  if (items.length === 0) return null;

  return (
    <section
      className="border-t border-border bg-card/30 py-10 md:py-12"
      aria-label="Produk yang dilihat terakhir"
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Clock
              className="size-5 text-[var(--accent-amber)]"
              aria-hidden="true"
              strokeWidth={1.75}
            />
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Dilihat Terakhir
            </h2>
            <span className="text-xs text-muted-foreground">
              ({items.length})
            </span>
          </div>
          <button
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Hapus riwayat produk dilihat"
          >
            <X className="size-3" aria-hidden="true" />
            Hapus
          </button>
        </div>

        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group flex w-40 shrink-0 flex-col gap-2 rounded-lg border border-border bg-card p-2.5 transition-colors hover:border-[var(--accent-amber)]/50 hover:bg-[var(--accent-amber)]/5"
            >
              {/* Thumbnail */}
              <div className="relative aspect-square w-full overflow-hidden rounded-md bg-muted">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="160px"
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Eye
                      className="size-6 text-muted-foreground/50"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                )}
              </div>

              {/* Info */}
              <p className="line-clamp-2 text-xs font-medium leading-snug text-foreground">
                {item.name}
              </p>
              {item.shortDescription && (
                <p className="line-clamp-1 text-[10px] leading-tight text-muted-foreground">
                  {item.shortDescription}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
