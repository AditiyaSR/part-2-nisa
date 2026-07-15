import * as React from "react";
import { notFound } from "next/navigation";
import { Prisma } from "@prisma/client";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { parseSpecs } from "@/lib/api-helpers";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site";
import type { Category, Product } from "@/types";
import { ProductDetailClient } from "@/components/public/product-detail-client";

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

  // JSON-LD structured data
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.shortDescription ||
      (product.description || "").slice(0, 300) ||
      `${product.name} — produk CV. DUTA ENGINEERING.`,
    image: product.image || `${siteConfig.url}/images/product-mechanical-seal.png`,
    brand: {
      "@type": "Brand",
      name: "CV. DUTA ENGINEERING",
    },
    ...(product.category?.name && {
      category: product.category.name,
    }),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: `${siteConfig.url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Produk",
        item: `${siteConfig.url}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${siteConfig.url}/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      {/* ===== JSON-LD Structured Data ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />

      {/* Client-side rendering with animations */}
      <ProductDetailClient
        product={product}
        waUrl={waUrl}
        related={related}
      />
    </>
  );
}
