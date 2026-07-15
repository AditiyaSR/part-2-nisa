"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Star, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import type { Category } from "@/types";

interface ProductFiltersProps {
  /** Active product categories (already filtered to type=product, active=true). */
  categories: Category[];
}

/**
 * Client-side filter bar for the products catalog page.
 *
 * UX:
 *  - Search input: controlled, syncs to URL on submit (Enter). Clear (X) button.
 *  - Category pills: links that preserve `search` & `featured` params.
 *    Horizontal scroll on mobile; equal row on desktop (4 categories fit).
 *  - Featured pill: toggle link (adds/removes `featured=true`).
 *
 * All navigation is via `router.push` so the underlying server component
 * re-fetches with the new search params. No client-side data fetching.
 */
export function ProductFilters({ categories }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentSearch = searchParams.get("search") || "";
  const currentFeatured = searchParams.get("featured") === "true";

  const [searchValue, setSearchValue] = React.useState(currentSearch);

  // Keep input in sync if URL changes externally (e.g. user clicks a category
  // pill or hits "Reset filter" elsewhere).
  React.useEffect(() => {
    setSearchValue(currentSearch);
  }, [currentSearch]);

  /**
   * Build a URL preserving the un-touched params and applying the overrides
   * passed in `opts`. Empty string removes a param.
   */
  const buildUrl = React.useCallback(
    (opts: { category?: string; search?: string; featured?: boolean }) => {
      const params = new URLSearchParams();
      const cat = opts.category !== undefined ? opts.category : currentCategory;
      const sea = opts.search !== undefined ? opts.search : currentSearch;
      const fea = opts.featured !== undefined ? opts.featured : currentFeatured;

      if (cat) params.set("category", cat);
      if (sea && sea.trim()) params.set("search", sea.trim());
      if (fea) params.set("featured", "true");

      const qs = params.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, currentCategory, currentSearch, currentFeatured],
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    router.push(buildUrl({ search: searchValue }));
  };

  const handleClearSearch = () => {
    setSearchValue("");
    router.push(buildUrl({ search: "" }));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ===== Search input ===== */}
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Cari produk"
        className="w-full"
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            name="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Cari produk — mechanical seal, pump, impeller..."
            className="h-11 rounded-md border-border pl-9 pr-9 text-sm"
            aria-label="Kata kunci pencarian"
          />
          {searchValue ? (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="Hapus kata kunci pencarian"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </form>

      {/* ===== Category pills + featured toggle ===== */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-thin"
          role="group"
          aria-label="Filter kategori produk"
        >
          <Link
            href={buildUrl({ category: "" })}
            aria-pressed={!currentCategory}
            aria-current={!currentCategory ? "true" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              !currentCategory
                ? "border-foreground/40 bg-foreground text-background"
                : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
            )}
          >
            Semua
          </Link>

          {categories.map((cat) => {
            const active = currentCategory === cat.slug;
            return (
              <Link
                key={cat.id}
                href={buildUrl({ category: cat.slug })}
                aria-pressed={active}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "border-foreground/40 bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                )}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>

        <Link
          href={buildUrl({ featured: !currentFeatured })}
          aria-pressed={currentFeatured}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            currentFeatured
              ? "border-[var(--accent-amber)] bg-[var(--accent-amber)]/10 text-amber-accent"
              : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
          )}
        >
          <Star
            className={cn("size-3.5", currentFeatured && "fill-current")}
            aria-hidden="true"
          />
          Featured
        </Link>
      </div>
    </div>
  );
}
