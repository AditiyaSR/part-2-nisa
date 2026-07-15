import * as React from "react";
import { Prisma } from "@prisma/client";
import { PackageOpen } from "lucide-react";
import { db } from "@/lib/db";
import { parseSpecs } from "@/lib/api-helpers";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/public/product-card";
import { ProductFilters } from "@/components/public/product-filters";
import { EmptyState } from "@/components/public/empty-state";

/**
 * Products catalog page — server component.
 *
 * Filters are read from `searchParams` (Next.js 16 — async):
 *   - `category`: category slug
 *   - `search`:   free-text search (matches name, shortDescription, description)
 *   - `featured`: "true" → only featured products
 *
 * The actual filter UI is rendered by `<ProductFilters />` (client) — it
 * reads the same URL params via `useSearchParams` and navigates with
 * `router.push`. The server then re-fetches with the updated params.
 */
interface ProductsPageProps {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
}

type ProductWithCategory = Prisma.ProductGetPayload<{
  include: { category: true };
}>;

function mapCategory(row: Prisma.CategoryGetPayload<Record<string, never>>): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    type: row.type as Category["type"],
    icon: row.icon,
    order: row.order,
    active: row.active,
  };
}

function mapProduct(row: ProductWithCategory): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription,
    description: row.description,
    image: row.image,
    categoryId: row.categoryId,
    category: row.category
      ? {
          id: row.category.id,
          name: row.category.name,
          slug: row.category.slug,
          description: row.category.description,
          type: row.category.type as Category["type"],
          icon: row.category.icon,
          order: row.category.order,
          active: row.category.active,
        }
      : null,
    featured: row.featured,
    active: row.active,
    order: row.order,
    specs: parseSpecs(row.specs),
    brandEquivalent: row.brandEquivalent,
  };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const categorySlug =
    typeof params.category === "string" ? params.category : undefined;
  const search =
    typeof params.search === "string" ? params.search.trim() : "";
  const featured = params.featured === "true";

  // Build the Prisma where clause from the URL filters.
  const where: Prisma.ProductWhereInput = { active: true };
  if (featured) where.featured = true;
  if (categorySlug) where.category = { slug: categorySlug };
  if (search.length > 0) {
    where.OR = [
      { name: { contains: search } },
      { shortDescription: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const [categories, productRows] = await Promise.all([
    db.category.findMany({
      where: { type: "product", active: true },
      orderBy: { order: "asc" },
    }),
    db.product.findMany({
      where,
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const productCategories = categories.map(mapCategory);
  const products = productRows.map(mapProduct);
  const activeCategory = categorySlug
    ? productCategories.find((c) => c.slug === categorySlug)
    : null;

  // Build the result-count description string.
  const filterParts: string[] = [];
  if (activeCategory) filterParts.push(`kategori "${activeCategory.name}"`);
  if (featured) filterParts.push("featured");
  if (search) filterParts.push(`pencarian "${search}"`);
  const filterSuffix = filterParts.length > 0 ? ` · ${filterParts.join(" · ")}` : "";

  return (
    <>
      {/* ===== Page header ===== */}
      <section className="border-b border-border bg-card/50 py-12 md:py-16">
        <div className="container mx-auto px-4 md:px-6">
          <span className="section-eyebrow">
            <span
              className="inline-block h-px w-6 bg-[var(--accent-amber)]"
              aria-hidden="true"
            />
            KATALOG
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Produk
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Mechanical seal, industrial pump, gear motor, dan spare part mesin
            industri.
          </p>
        </div>
      </section>

      {/* ===== Catalog body ===== */}
      <section className="py-8 md:py-12" aria-label="Daftar produk">
        <div className="container mx-auto px-4 md:px-6">
          {/* Filter bar — wrapped in Suspense because ProductFilters uses
              useSearchParams (Next.js requires a Suspense boundary when
              prerendering is involved). */}
          <React.Suspense fallback={<div className="h-24" />}>
            <ProductFilters categories={productCategories} />
          </React.Suspense>

          {/* Result count */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <p
              className="text-sm text-muted-foreground"
              aria-live="polite"
              aria-atomic="true"
            >
              {products.length > 0 ? (
                <>
                  Menampilkan{" "}
                  <span className="font-semibold text-foreground">
                    {products.length}
                  </span>{" "}
                  produk{filterSuffix}
                </>
              ) : (
                "Tidak ada produk yang cocok dengan filter"
              )}
            </p>
          </div>

          {/* Grid or empty state */}
          {products.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-6"
              icon={PackageOpen}
              title="Tidak ada produk ditemukan"
              description="Coba ubah filter atau kata kunci pencarian."
              actionLabel="Reset filter"
              actionHref="/products"
            />
          )}
        </div>
      </section>
    </>
  );
}
