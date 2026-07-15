import * as React from "react";
import { Prisma } from "@prisma/client";
import { PackageOpen } from "lucide-react";
import { db } from "@/lib/db";
import { parseProcessSteps } from "@/lib/api-helpers";
import type { Category, Service } from "@/types";
import { ServiceCard } from "@/components/public/service-card";
import { ServiceFilters } from "@/components/public/service-filters";
import { EmptyState } from "@/components/public/empty-state";

/**
 * Services catalog page — server component.
 *
 * Mirrors `ProductsPage` but for services. Same filter shape:
 *   - `category`: category slug (service categories)
 *   - `search`:   free-text search (matches name, shortDescription, description)
 *   - `featured`: "true" → only featured services
 *
 * UI rendered by `<ServiceFilters />` (client).
 */
interface ServicesPageProps {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
}

type ServiceWithCategory = Prisma.ServiceGetPayload<{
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

function mapService(row: ServiceWithCategory): Service {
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
    processSteps: parseProcessSteps(row.processSteps),
  };
}

export default async function ServicesPage({ searchParams }: ServicesPageProps) {
  const params = await searchParams;
  const categorySlug =
    typeof params.category === "string" ? params.category : undefined;
  const search =
    typeof params.search === "string" ? params.search.trim() : "";
  const featured = params.featured === "true";

  const where: Prisma.ServiceWhereInput = { active: true };
  if (featured) where.featured = true;
  if (categorySlug) where.category = { slug: categorySlug };
  if (search.length > 0) {
    where.OR = [
      { name: { contains: search } },
      { shortDescription: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const [categories, serviceRows] = await Promise.all([
    db.category.findMany({
      where: { type: "service", active: true },
      orderBy: { order: "asc" },
    }),
    db.service.findMany({
      where,
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const serviceCategories = categories.map(mapCategory);
  const services = serviceRows.map(mapService);
  const activeCategory = categorySlug
    ? serviceCategories.find((c) => c.slug === categorySlug)
    : null;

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
            LAYANAN
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Layanan
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Repair, overhaul, lapping, dan pembuatan mechanical seal custom.
          </p>
        </div>
      </section>

      {/* ===== Catalog body ===== */}
      <section className="py-8 md:py-12" aria-label="Daftar layanan">
        <div className="container mx-auto px-4 md:px-6">
          <React.Suspense fallback={<div className="h-24" />}>
            <ServiceFilters categories={serviceCategories} />
          </React.Suspense>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <p
              className="text-sm text-muted-foreground"
              aria-live="polite"
              aria-atomic="true"
            >
              {services.length > 0 ? (
                <>
                  Menampilkan{" "}
                  <span className="font-semibold text-foreground">
                    {services.length}
                  </span>{" "}
                  layanan{filterSuffix}
                </>
              ) : (
                "Tidak ada layanan yang cocok dengan filter"
              )}
            </p>
          </div>

          {services.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-6"
              icon={PackageOpen}
              title="Tidak ada layanan ditemukan"
              description="Coba ubah filter atau kata kunci pencarian."
              actionLabel="Reset filter"
              actionHref="/services"
            />
          )}
        </div>
      </section>
    </>
  );
}
