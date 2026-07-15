import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Prisma } from "@prisma/client";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleDot,
  Cog,
  Fan,
  Flame,
  Globe2,
  MessageCircle,
  Package,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { db } from "@/lib/db";
import { parseSpecs } from "@/lib/api-helpers";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site";
import type { Category, Product } from "@/types";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { SectionHeading } from "@/components/public/section-heading";
import { ProductCard } from "@/components/public/product-card";
import { AddToInquiryButton } from "@/components/public/add-to-inquiry-button";
import { CompareButton } from "@/components/public/compare-button";
import { Badge } from "@/components/ui/badge";

/**
 * Product detail page — server component.
 *
 * URL: /products/[slug]
 *
 * Fetches the product (active only) plus related products in the same
 * category. Falls back to featured products when the product has no
 * category. All data is fetched directly via the Prisma client — no API
 * waterfalls.
 *
 * `dynamic = "force-dynamic"` ensures the page is never statically cached
 * (admin edits to products appear immediately on the public site).
 */

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

// ===== DB → typed public model mappers =====
type ProductWithCategory = Prisma.ProductGetPayload<{
  include: { category: true };
}>;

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

// ===== Category icon (Lucide) — matches product-card.tsx =====
/**
 * Stable sub-component (declared at module scope) that renders the right
 * Lucide icon based on the product's category slug — declared at module
 * scope to satisfy the `react-hooks/static-components` rule.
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

// ===== generateMetadata for SEO =====
export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    select: {
      name: true,
      shortDescription: true,
      description: true,
      image: true,
      active: true,
    },
  });

  if (!product || !product.active) {
    return {
      title: "Produk tidak ditemukan",
      description: "Produk yang Anda cari tidak tersedia.",
    };
  }

  const description =
    product.shortDescription ||
    (product.description || "").slice(0, 160) ||
    `${product.name} — produk CV. DUTA ENGINEERING.`;

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      type: "website",
      images: product.image ? [{ url: product.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;

  // Parallel: product (active) + site settings (for WhatsApp number).
  const [productRow, siteSettingsRow] = await Promise.all([
    db.product.findUnique({
      where: { slug },
      include: { category: true },
    }),
    db.siteSettings.findUnique({ where: { id: "singleton" } }),
  ]);

  if (!productRow || !productRow.active) {
    notFound();
  }

  const product = mapProduct(productRow);
  const specs = product.specs ?? [];

  const whatsappNumber =
    siteSettingsRow?.whatsappNumber || siteConfig.whatsappNumber;
  const waMessage = `Halo CV. Duta Engineering, saya tertarik dengan produk: ${product.name}. Mohon informasi lebih lanjut.`;
  const waUrl = buildWhatsAppContactUrl(whatsappNumber, waMessage);

  // Related products: same category, exclude current, take 4.
  // Fallback to other featured products if the product has no category.
  let relatedRows: ProductWithCategory[] = [];
  if (product.categoryId) {
    relatedRows = await db.product.findMany({
      where: {
        active: true,
        categoryId: product.categoryId,
        NOT: { id: product.id },
      },
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 4,
    });
  }
  // Fallback (or top-up) with featured products.
  if (relatedRows.length < 4) {
    const excludeIds = new Set<string>([
      product.id,
      ...relatedRows.map((r) => r.id),
    ]);
    const fallback = await db.product.findMany({
      where: {
        active: true,
        featured: true,
        NOT: { id: { in: Array.from(excludeIds) } },
      },
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 4 - relatedRows.length,
    });
    relatedRows = [...relatedRows, ...fallback];
  }

  const related = relatedRows.map(mapProduct);

  const categorySlug = product.category?.slug;

  // Trust indicators — static, from real brief.
  const trustItems = [
    {
      icon: Globe2,
      label: "Made in Japan",
      // Only show on mechanical-seal category to stay truthful.
      show: product.category?.slug === "mechanical-seal",
    },
    {
      icon: Wrench,
      label: "Repair & Maintenance",
      show: true,
    },
    {
      icon: Cog,
      label: "Custom Manufacturing",
      show: true,
    },
  ].filter((t) => t.show);

  return (
    <>
      {/* ===== Breadcrumbs ===== */}
      <section className="border-b border-border bg-card/50 py-4">
        <div className="container mx-auto px-4 md:px-6">
          <Breadcrumbs
            items={[
              { label: "Beranda", href: "/" },
              { label: "Produk", href: "/products" },
              { label: product.name },
            ]}
          />
        </div>
      </section>

      {/* ===== Detail body ===== */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
            {/* ===== LEFT: image gallery ===== */}
            <div className="flex flex-col gap-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-card shadow-sm sm:aspect-[4/3] lg:aspect-square">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
                    <ProductCategoryGlyph
                      slug={categorySlug}
                      className="size-20 text-amber-accent/70"
                      strokeWidth={1.25}
                    />
                    <span className="text-5xl font-bold uppercase text-foreground/30">
                      {product.name.charAt(0)}
                    </span>
                  </div>
                )}

                {/* Featured badge */}
                {product.featured ? (
                  <Badge className="absolute left-3 top-3 gap-1 border-transparent bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] shadow-sm">
                    Featured
                  </Badge>
                ) : null}
              </div>

              {/* Thumbnail row — placeholder for future multi-image gallery.
                  For now we render a single thumbnail of the main image. */}
              <div className="flex gap-3">
                <div className="relative size-20 overflow-hidden rounded-md border border-border bg-muted">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <ProductCategoryGlyph
                        slug={categorySlug}
                        className="size-6 text-muted-foreground"
                        strokeWidth={1.5}
                      />
                    </div>
                  )}
                  <span
                    className="absolute inset-0 rounded-md ring-2 ring-[var(--accent-amber)]/60 ring-offset-2 ring-offset-background"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* ===== RIGHT: info ===== */}
            <div className="flex flex-col gap-5">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                {product.category?.name ? (
                  <Badge
                    variant="secondary"
                    className="gap-1.5 border border-border/60 bg-muted"
                  >
                    <ProductCategoryGlyph
                      slug={categorySlug}
                      className="size-3.5 text-amber-accent"
                    />
                    {product.category.name}
                  </Badge>
                ) : null}
                {product.featured ? (
                  <Badge
                    variant="outline"
                    className="gap-1.5 border-[var(--accent-amber)]/40 text-amber-accent"
                  >
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Featured
                  </Badge>
                ) : null}
              </div>

              {/* Title */}
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
                {product.name}
              </h1>

              {/* Short description */}
              {product.shortDescription ? (
                <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {product.shortDescription}
                </p>
              ) : null}

              {/* Specs table */}
              {specs.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                  <div className="border-b border-border bg-muted/50 px-4 py-2.5">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      Spesifikasi
                    </h2>
                  </div>
                  <dl className="divide-y divide-border">
                    {specs.map((spec, idx) => (
                      <div
                        key={`${spec.label}-${idx}`}
                        className="grid grid-cols-3 gap-3 px-4 py-3 text-sm"
                      >
                        <dt className="font-medium text-muted-foreground">
                          {spec.label}
                        </dt>
                        <dd className="col-span-2 font-semibold text-foreground">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              {/* Brand equivalent hint */}
              {product.brandEquivalent ? (
                <div className="flex items-start gap-3 rounded-lg border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/10 p-4">
                  <CheckCircle2
                    className="mt-0.5 size-5 shrink-0 text-amber-accent"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-semibold text-foreground">
                      Equivalent available
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Menerima pembuatan equivalent untuk:{" "}
                      <span className="font-semibold text-foreground">
                        {product.brandEquivalent}
                      </span>
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Action buttons */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <AddToInquiryButton
                  item={{
                    id: product.id,
                    type: "product",
                    name: product.name,
                    slug: product.slug,
                    image: product.image ?? null,
                    shortDescription: product.shortDescription ?? null,
                  }}
                  size="lg"
                  className="btn-industrial flex-1 sm:flex-none"
                  label="Tambah ke Inquiry"
                />
                <Link
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-industrial flex-1 sm:flex-none"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Chat via WhatsApp
                </Link>
                <CompareButton
                  product={product}
                  size="lg"
                  variant="outline"
                  className="shrink-0"
                />
              </div>

              {/* Trust indicators */}
              {trustItems.length > 0 ? (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4">
                  {trustItems.map(({ icon: Icon, label }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                    >
                      <Icon
                        className="size-3.5 text-amber-accent"
                        aria-hidden="true"
                        strokeWidth={1.75}
                      />
                      {label}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Permalink hint */}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck
                  className="size-3.5 text-amber-accent"
                  aria-hidden="true"
                  strokeWidth={1.75}
                />
                <span>
                  Katalog resmi CV. DUTA ENGINEERING — sejak {siteConfig.establishedYear}.
                </span>
              </div>
            </div>
          </div>

          {/* ===== Full description ===== */}
          {product.description ? (
            <div className="mt-12 max-w-3xl">
              <div className="divider-amber mb-5">
                <span>Deskripsi Produk</span>
              </div>
              <div className="prose prose-sm max-w-none sm:prose-base dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:leading-relaxed prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-amber-accent">
                {product.description
                  .split(/\n\n+/)
                  .map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
              </div>
            </div>
          ) : null}

          {/* CTA back to catalog */}
          <div className="mt-10 flex justify-start">
            <Link
              href="/products"
              className="btn-outline-industrial"
            >
              <ArrowRight
                className="size-4 rotate-180"
                aria-hidden="true"
              />
              Kembali ke katalog
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Related products ===== */}
      {related.length > 0 ? (
        <section
          className="border-t border-border bg-card/50 py-12 md:py-16"
          aria-label="Produk terkait"
        >
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="PRODUK TERKAIT"
                title="Produk Lain yang Mungkin Anda Butuhkan"
                description="Jelajahi produk lain dalam kategori yang sama atau produk unggulan kami."
              />
              <Link
                href="/products"
                className="btn-outline-industrial shrink-0"
              >
                Lihat Semua Produk
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
