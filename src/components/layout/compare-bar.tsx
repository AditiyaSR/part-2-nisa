"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, GitCompare, Plus, X } from "lucide-react";
import { useCompare } from "@/stores/compare";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Product } from "@/types";

/**
 * Floating comparison bar — shows at bottom of viewport when 1+ products
 * are selected for comparison. Lets user view the comparison table (Sheet)
 * or navigate to a full comparison page.
 *
 * Also renders the comparison Sheet (side="right") with a spec-by-spec table.
 */
export function CompareBar() {
  const router = useRouter();
  const items = useCompare((s) => s.items);
  const isOpen = useCompare((s) => s.isOpen);
  const openCompare = useCompare((s) => s.openCompare);
  const closeCompare = useCompare((s) => s.closeCompare);
  const removeItem = useCompare((s) => s.removeItem);
  const clear = useCompare((s) => s.clear);
  const maxItems = useCompare((s) => s.maxItems);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || items.length === 0) return null;

  // Collect all unique spec labels across selected products
  const allSpecLabels: string[] = [];
  for (const item of items) {
    if (item.specs) {
      for (const spec of item.specs) {
        if (!allSpecLabels.includes(spec.label)) {
          allSpecLabels.push(spec.label);
        }
      }
    }
  }

  return (
    <>
      {/* Floating bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 animate-slide-down border-t border-border bg-background/95 shadow-2xl backdrop-blur-md"
        role="region"
        aria-label="Bilah perbandingan produk"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          {/* Selected items preview */}
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-thin">
            <div className="flex shrink-0 items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-md border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
                <GitCompare className="size-4 text-amber-accent" aria-hidden="true" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-semibold text-foreground">
                  Bandingkan ({items.length}/{maxItems})
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Pilih hingga {maxItems} produk
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group relative flex shrink-0 items-center gap-2 rounded-md border border-border bg-card px-2 py-1.5"
                >
                  <span className="size-7 shrink-0 overflow-hidden rounded bg-muted">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        width={28}
                        height={28}
                        className="size-full object-cover"
                      />
                    ) : (
                      <span className="flex size-full items-center justify-center text-[10px] font-bold uppercase text-muted-foreground">
                        {item.name.charAt(0)}
                      </span>
                    )}
                  </span>
                  <span className="max-w-[120px] truncate text-xs font-medium text-foreground">
                    {item.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="flex size-5 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
                    aria-label={`Hapus ${item.name} dari perbandingan`}
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {/* Empty slots */}
              {Array.from({ length: Math.max(0, maxItems - items.length) }).map((_, i) => (
                <Link
                  key={`empty-${i}`}
                  href="/products"
                  className="flex size-9 shrink-0 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  aria-label="Tambah produk untuk dibandingkan"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clear}
              className="text-muted-foreground hover:text-foreground"
            >
              Kosongkan
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={openCompare}
              className="bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] hover:bg-[var(--accent-amber)]"
              disabled={items.length < 2}
            >
              <GitCompare className="size-4" aria-hidden="true" />
              {items.length < 2 ? "Pilih minimal 2" : "Bandingkan Sekarang"}
            </Button>
          </div>
        </div>
      </div>

      {/* Comparison Sheet (side panel with full table) */}
      <Sheet open={isOpen} onOpenChange={(o) => (o ? openCompare() : closeCompare())}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto scrollbar-thin sm:max-w-4xl"
        >
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <GitCompare className="size-5 text-amber-accent" aria-hidden="true" />
              Perbandingan Produk
            </SheetTitle>
            <SheetDescription>
              Membandingkan {items.length} produk secara berdampingan.
            </SheetDescription>
          </SheetHeader>

          {/* Comparison table */}
          <div className="mt-6 overflow-x-auto scrollbar-thin">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-32 bg-background p-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Spesifikasi
                  </th>
                  {items.map((product) => (
                    <th key={product.id} className="min-w-[180px] border-l border-border p-3 text-left align-top">
                      <div className="flex flex-col gap-2">
                        {/* Image */}
                        <div className="relative aspect-square w-full overflow-hidden rounded-md border border-border bg-muted">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="180px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-2xl font-bold uppercase text-muted-foreground/30">
                              {product.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        {/* Name + category */}
                        <Link
                          href={`/products/${product.slug}`}
                          className="text-sm font-semibold leading-snug text-foreground hover:text-amber-accent"
                        >
                          {product.name}
                        </Link>
                        {product.category?.name ? (
                          <Badge variant="secondary" className="w-fit text-[10px]">
                            {product.category.name}
                          </Badge>
                        ) : null}
                        {product.featured ? (
                          <Badge className="w-fit bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] text-[10px]">
                            Featured
                          </Badge>
                        ) : null}
                        {/* Remove button */}
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          className="mt-1 inline-flex w-fit items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-destructive"
                        >
                          <X className="size-3" aria-hidden="true" />
                          Hapus
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Short description */}
                <tr className="border-t border-border">
                  <td className="sticky left-0 z-10 bg-background p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Deskripsi
                  </td>
                  {items.map((product) => (
                    <td key={product.id} className="border-l border-border p-3 text-sm text-muted-foreground">
                      {product.shortDescription || "—"}
                    </td>
                  ))}
                </tr>

                {/* Brand equivalent */}
                <tr className="border-t border-border">
                  <td className="sticky left-0 z-10 bg-background p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Equivalent
                  </td>
                  {items.map((product) => (
                    <td key={product.id} className="border-l border-border p-3 text-sm">
                      {product.brandEquivalent ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-accent">
                          <Check className="size-3.5" aria-hidden="true" />
                          {product.brandEquivalent}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Each spec row */}
                {allSpecLabels.map((label) => (
                  <tr key={label} className="border-t border-border">
                    <td className="sticky left-0 z-10 bg-background p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {label}
                    </td>
                    {items.map((product) => {
                      const spec = product.specs?.find((s) => s.label === label);
                      return (
                        <td key={product.id} className="border-l border-border p-3 text-sm text-foreground">
                          {spec ? spec.value : <span className="text-muted-foreground">—</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Add to inquiry row */}
                <tr className="border-t border-border">
                  <td className="sticky left-0 z-10 bg-background p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Aksi
                  </td>
                  {items.map((product) => (
                    <td key={product.id} className="border-l border-border p-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          router.push(`/products/${product.slug}`);
                        }}
                      >
                        Lihat Detail
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clear}
              className="text-muted-foreground hover:text-foreground"
            >
              Kosongkan perbandingan
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => closeCompare()}
            >
              Tutup
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
