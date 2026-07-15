"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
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
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { SectionHeading } from "@/components/public/section-heading";
import { ProductCard } from "@/components/public/product-card";
import { AddToInquiryButton } from "@/components/public/add-to-inquiry-button";
import { CompareButton } from "@/components/public/compare-button";
import { RecordProductView } from "@/components/public/record-product-view";
import { RecentlyViewed } from "@/components/public/recently-viewed";
import { ScrollReveal } from "@/components/public/scroll-reveal";
import type { Category, Product } from "@/types";

/** Category icon glyph */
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

interface ProductDetailClientProps {
  product: Product;
  waUrl: string;
  related: Product[];
}

/**
 * Client-side wrapper for the product detail page.
 * Handles all animations, sticky sidebar, and enhanced interactions.
 */
export function ProductDetailClient({
  product,
  waUrl,
  related,
}: ProductDetailClientProps) {
  const specs = product.specs ?? [];
  const categorySlug = product.category?.slug;

  // Parse images array from product
  const galleryImages = React.useMemo(() => {
    const imgs: string[] = [];
    if (product.image) imgs.push(product.image);
    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img && !imgs.includes(img)) imgs.push(img);
      });
    }
    return imgs;
  }, [product.image, product.images]);

  const [selectedImage, setSelectedImage] = React.useState<string | null>(
    galleryImages[0] ?? null
  );

  const trustItems = [
    {
      icon: Globe2,
      label: "Made in Japan",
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
      {/* Record product view */}
      <RecordProductView
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          image: product.image,
          shortDescription: product.shortDescription,
        }}
      />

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
            {/* ===== LEFT: image gallery with dramatic entrance ===== */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
              className="flex flex-col gap-4"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-card shadow-sm sm:aspect-[4/3] lg:aspect-square">
                {selectedImage ? (
                  <motion.div
                    key={selectedImage}
                    initial={{ scale: 1.1, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={selectedImage}
                      alt={product.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </motion.div>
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

              {/* Thumbnail gallery row */}
              {galleryImages.length > 1 ? (
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(img)}
                      className="relative size-20 shrink-0 overflow-hidden rounded-md border bg-muted transition-all focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]/60 focus:ring-offset-2"
                      aria-label={`Lihat gambar ${idx + 1}`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} — gambar ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                      {selectedImage === img && (
                        <span
                          className="absolute inset-0 rounded-md ring-2 ring-[var(--accent-amber)]/60 ring-offset-2 ring-offset-background"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ))}
                </div>
              ) : galleryImages.length === 1 ? (
                <div className="flex gap-3">
                  <div className="relative size-20 overflow-hidden rounded-md border border-border bg-muted">
                    {galleryImages[0] ? (
                      <Image
                        src={galleryImages[0]}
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
              ) : null}
            </motion.div>

            {/* ===== RIGHT: info with stagger entrance ===== */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
              className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start"
            >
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

              {/* Specs table with hover effects */}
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
                        className="grid grid-cols-3 gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/50"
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

              {/* Action buttons — sticky on desktop */}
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
                  Katalog resmi CV. DUTA ENGINEERING — sejak 2003.
                </span>
              </div>
            </motion.div>
          </div>

          {/* ===== Full description ===== */}
          {product.description ? (
            <ScrollReveal animation="fade-up" delay={0.3}>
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
            </ScrollReveal>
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

      {/* ===== Related products — horizontal scroll on mobile ===== */}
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

            {/* Horizontal scroll on mobile, grid on desktop */}
            <div className="mt-8 flex gap-5 overflow-x-auto pb-4 scrollbar-thin md:hidden">
              {related.map((rel) => (
                <div key={rel.id} className="w-72 shrink-0">
                  <ProductCard product={rel} />
                </div>
              ))}
            </div>
            <div className="mt-8 hidden grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 md:grid">
              {related.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ===== Recently Viewed ===== */}
      <RecentlyViewed />
    </>
  );
}
