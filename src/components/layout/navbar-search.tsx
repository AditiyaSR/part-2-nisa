"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package, Search, Wrench, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchResultItem {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  image?: string | null;
  featured: boolean;
  categoryName?: string | null;
  categorySlug?: string | null;
}

interface SearchResponse {
  products: SearchResultItem[];
  services: SearchResultItem[];
  total: number;
}

/**
 * Navbar search with live dropdown autocomplete.
 * - Debounced 250ms fetch to /api/public/search?q=
 * - Dropdown shows up to 5 products + 5 services, grouped
 * - Enter navigates to /products?search=...
 * - Esc closes, click-outside closes
 * - Keyboard nav (ArrowUp/Down) optional but nice
 */
export function NavbarSearch({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResponse | null>(null);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  // Debounced search
  React.useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    const q = query.trim();
    if (q.length < 1) {
      setResults(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const controller = new AbortController();
        abortRef.current = controller;
        const res = await fetch(
          `/api/public/search?q=${encodeURIComponent(q)}&limit=5`,
          { signal: controller.signal }
        );
        const json = await res.json();
        if (json.ok) {
          setResults(json.data);
          setOpen(true);
          setActiveIndex(-1);
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          // silent
        }
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Click outside to close
  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Keyboard shortcut: Cmd/Ctrl + K to focus search
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const allItems: { type: "product" | "service"; item: SearchResultItem }[] = React.useMemo(() => {
    if (!results) return [];
    const products = results.products.map((item) => ({ type: "product" as const, item }));
    const services = results.services.map((item) => ({ type: "service" as const, item }));
    return [...products, ...services];
  }, [results]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, allItems.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && allItems[activeIndex]) {
        const { type, item } = allItems[activeIndex];
        router.push(`/${type === "product" ? "products" : "services"}/${item.slug}`);
        setOpen(false);
        setQuery("");
        inputRef.current?.blur();
      } else if (query.trim().length > 0) {
        router.push(`/products?search=${encodeURIComponent(query.trim())}`);
        setOpen(false);
        inputRef.current?.blur();
      }
    }
  };

  const hasResults = results && results.total > 0;
  const showDropdown = open && (loading || hasResults || (query.trim().length > 0 && !loading));

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {/* Search input */}
      <div
        className={cn(
          "group relative flex h-9 items-center gap-2 rounded-md border border-border bg-background/60 px-3 transition-all",
          "focus-within:border-[var(--accent-amber)]/60 focus-within:bg-background focus-within:shadow-sm",
          open && "border-[var(--accent-amber)]/60 bg-background shadow-sm"
        )}
      >
        <Search
          className="size-4 shrink-0 text-muted-foreground group-focus-within:text-amber-accent"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Cari produk atau layanan..."
          aria-label="Cari produk atau layanan"
          aria-expanded={open}
          aria-controls="navbar-search-dropdown"
          role="combobox"
          autoComplete="off"
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults(null);
              inputRef.current?.focus();
            }}
            className="shrink-0 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
            aria-label="Hapus pencarian"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : (
          <kbd
            className="hidden shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground lg:inline-block"
            aria-hidden="true"
          >
            ⌘K
          </kbd>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown ? (
        <div
          id="navbar-search-dropdown"
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-border bg-popover shadow-lg"
        >
          {loading ? (
            <div className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
              <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              Mencari...
            </div>
          ) : hasResults ? (
            <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
              {/* Products group */}
              {results!.products.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-1.5">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <Package className="size-3" aria-hidden="true" />
                      Produk
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {results!.products.length} hasil
                    </span>
                  </div>
                  {results!.products.map((p, i) => {
                    const idx = i;
                    return (
                      <SearchResultRow
                        key={`p-${p.id}`}
                        type="product"
                        item={p}
                        active={activeIndex === idx}
                        onHover={() => setActiveIndex(idx)}
                        onClick={() => {
                          router.push(`/products/${p.slug}`);
                          setOpen(false);
                          setQuery("");
                        }}
                      />
                    );
                  })}
                </div>
              ) : null}

              {/* Services group */}
              {results!.services.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-1.5">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <Wrench className="size-3" aria-hidden="true" />
                      Layanan
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {results!.services.length} hasil
                    </span>
                  </div>
                  {results!.services.map((s, i) => {
                    const idx = results!.products.length + i;
                    return (
                      <SearchResultRow
                        key={`s-${s.id}`}
                        type="service"
                        item={s}
                        active={activeIndex === idx}
                        onHover={() => setActiveIndex(idx)}
                        onClick={() => {
                          router.push(`/services/${s.slug}`);
                          setOpen(false);
                          setQuery("");
                        }}
                      />
                    );
                  })}
                </div>
              ) : null}

              {/* Footer: see all results */}
              <div className="border-t border-border bg-muted/30 p-2">
                <button
                  type="button"
                  onClick={() => {
                    router.push(`/products?search=${encodeURIComponent(query.trim())}`);
                    setOpen(false);
                    inputRef.current?.blur();
                  }}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm font-medium text-foreground hover:bg-accent"
                >
                  <span>Lihat semua hasil untuk &ldquo;{query.trim()}&rdquo;</span>
                  <ArrowRight className="size-3.5 text-amber-accent" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                Tidak ada hasil untuk &ldquo;{query.trim()}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Coba kata kunci lain seperti &ldquo;seal&rdquo; atau &ldquo;pump&rdquo;.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function SearchResultRow({
  type,
  item,
  active,
  onHover,
  onClick,
}: {
  type: "product" | "service";
  item: SearchResultItem;
  active: boolean;
  onHover: () => void;
  onClick: () => void;
}) {
  return (
    <Link
      href={`/${type === "product" ? "products" : "services"}/${item.slug}`}
      onClick={onClick}
      onMouseEnter={onHover}
      role="option"
      aria-selected={active}
      className={cn(
        "flex items-start gap-3 border-b border-border/60 px-3 py-2.5 transition-colors last:border-b-0",
        active ? "bg-accent" : "hover:bg-accent/60"
      )}
    >
      {/* Icon / thumbnail */}
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted">
        {type === "product" ? (
          <Package className="size-4 text-amber-accent" aria-hidden="true" />
        ) : (
          <Wrench className="size-4 text-amber-accent" aria-hidden="true" />
        )}
      </span>

      {/* Text */}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-medium text-foreground">{item.name}</span>
          {item.featured ? (
            <span
              className="shrink-0 rounded bg-[var(--accent-amber)]/15 px-1 py-0.5 text-[9px] font-bold uppercase text-amber-accent"
            >
              Featured
            </span>
          ) : null}
        </span>
        {item.shortDescription ? (
          <span className="line-clamp-1 text-xs text-muted-foreground">
            {item.shortDescription}
          </span>
        ) : null}
        {item.categoryName ? (
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
            {item.categoryName}
          </span>
        ) : null}
      </span>

      <ArrowRight
        className="mt-1 size-3.5 shrink-0 text-muted-foreground/50"
        aria-hidden="true"
      />
    </Link>
  );
}
