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
  Hammer,
  MessageCircle,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { db } from "@/lib/db";
import { parseProcessSteps } from "@/lib/api-helpers";
import { buildWhatsAppContactUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/config/site";
import type { Category, ProcessStep, Service } from "@/types";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { SectionHeading } from "@/components/public/section-heading";
import { ServiceCard } from "@/components/public/service-card";
import { AddToInquiryButton } from "@/components/public/add-to-inquiry-button";
import { Badge } from "@/components/ui/badge";

/**
 * Service detail page — server component.
 *
 * URL: /services/[slug]
 *
 * Mirrors the product detail page but for services. Adds a process-steps
 * timeline section ("Proses Pengerjaan") — a vertical timeline with
 * numbered amber-bordered circles connected by a left vertical line.
 *
 * `dynamic = "force-dynamic"` — never statically cached (admin edits
 * appear immediately on the public site).
 */

export const dynamic = "force-dynamic";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

// ===== DB → typed public model mappers =====
type ServiceWithCategory = Prisma.ServiceGetPayload<{
  include: { category: true };
}>;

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

// ===== Category icon (Lucide) — matches service-card.tsx =====
/**
 * Stable sub-component (declared at module scope) that renders the right
 * Lucide icon based on the service's category slug — declared at module
 * scope to satisfy the `react-hooks/static-components` rule.
 */
function ServiceCategoryGlyph({
  slug,
  className,
  strokeWidth = 1.5,
}: {
  slug?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  switch (slug) {
    case "repair-maintenance":
      return <Wrench className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case "pembuatan-manufacturing":
      return <Hammer className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    default:
      return <Wrench className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}

// ===== generateMetadata for SEO =====
export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    select: {
      name: true,
      shortDescription: true,
      description: true,
      image: true,
      active: true,
    },
  });

  if (!service || !service.active) {
    return {
      title: "Layanan tidak ditemukan",
      description: "Layanan yang Anda cari tidak tersedia.",
    };
  }

  const description =
    service.shortDescription ||
    (service.description || "").slice(0, 160) ||
    `${service.name} — layanan CV. DUTA ENGINEERING.`;

  return {
    title: service.name,
    description,
    openGraph: {
      title: service.name,
      description,
      type: "website",
      images: service.image ? [{ url: service.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: service.name,
      description,
      images: service.image ? [service.image] : undefined,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;

  // Parallel: service (active) + site settings (for WhatsApp number).
  const [serviceRow, siteSettingsRow] = await Promise.all([
    db.service.findUnique({
      where: { slug },
      include: { category: true },
    }),
    db.siteSettings.findUnique({ where: { id: "singleton" } }),
  ]);

  if (!serviceRow || !serviceRow.active) {
    notFound();
  }

  const service = mapService(serviceRow);
  const processSteps: ProcessStep[] = service.processSteps ?? [];

  const whatsappNumber =
    siteSettingsRow?.whatsappNumber || siteConfig.whatsappNumber;
  const waMessage = `Halo CV. Duta Engineering, saya tertarik dengan layanan: ${service.name}. Mohon informasi lebih lanjut.`;
  const waUrl = buildWhatsAppContactUrl(whatsappNumber, waMessage);

  // Related services: same category, exclude current, take 3.
  // Fallback to other featured services if no category.
  let relatedRows: ServiceWithCategory[] = [];
  if (service.categoryId) {
    relatedRows = await db.service.findMany({
      where: {
        active: true,
        categoryId: service.categoryId,
        NOT: { id: service.id },
      },
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 3,
    });
  }
  if (relatedRows.length < 3) {
    const excludeIds = new Set<string>([
      service.id,
      ...relatedRows.map((r) => r.id),
    ]);
    const fallback = await db.service.findMany({
      where: {
        active: true,
        featured: true,
        NOT: { id: { in: Array.from(excludeIds) } },
      },
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 3 - relatedRows.length,
    });
    relatedRows = [...relatedRows, ...fallback];
  }

  const related = relatedRows.map(mapService);

  const categorySlug = service.category?.slug;

  // ===== JSON-LD Structured Data =====
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description:
      service.shortDescription ||
      (service.description || "").slice(0, 300) ||
      `${service.name} — layanan CV. DUTA ENGINEERING.`,
    provider: {
      "@type": "Organization",
      name: "CV. DUTA ENGINEERING",
      url: siteConfig.url,
    },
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
        name: "Layanan",
        item: `${siteConfig.url}/services`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: service.name,
        item: `${siteConfig.url}/services/${service.slug}`,
      },
    ],
  };

  return (
    <>
      {/* ===== JSON-LD Structured Data ===== */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />

      {/* ===== Breadcrumbs ===== */}
      <section className="border-b border-border bg-card/50 py-4">
        <div className="container mx-auto px-4 md:px-6">
          <Breadcrumbs
            items={[
              { label: "Beranda", href: "/" },
              { label: "Layanan", href: "/services" },
              { label: service.name },
            ]}
          />
        </div>
      </section>

      {/* ===== Detail body ===== */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
            {/* ===== LEFT: image ===== */}
            <div className="flex flex-col gap-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-card shadow-sm sm:aspect-[4/3] lg:aspect-square">
                {service.image ? (
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
                    <ServiceCategoryGlyph
                      slug={categorySlug}
                      className="size-20 text-amber-accent/70"
                      strokeWidth={1.25}
                    />
                    <span className="text-5xl font-bold uppercase text-foreground/30">
                      {service.name.charAt(0)}
                    </span>
                  </div>
                )}

                {service.featured ? (
                  <Badge className="absolute left-3 top-3 gap-1 border-transparent bg-[var(--accent-amber)] text-[oklch(0.18_0.02_255)] shadow-sm">
                    Featured
                  </Badge>
                ) : null}
              </div>

              {/* Thumbnail row — single thumbnail placeholder */}
              <div className="flex gap-3">
                <div className="relative size-20 overflow-hidden rounded-md border border-border bg-muted">
                  {service.image ? (
                    <Image
                      src={service.image}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <ServiceCategoryGlyph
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
                {service.category?.name ? (
                  <Badge
                    variant="secondary"
                    className="gap-1.5 border border-border/60 bg-muted"
                  >
                    <ServiceCategoryGlyph
                      slug={categorySlug}
                      className="size-3.5 text-amber-accent"
                    />
                    {service.category.name}
                  </Badge>
                ) : null}
                {service.featured ? (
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
                {service.name}
              </h1>

              {/* Short description */}
              {service.shortDescription ? (
                <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {service.shortDescription}
                </p>
              ) : null}

              {/* Process steps preview chip */}
              {processSteps.length > 0 ? (
                <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm">
                  <span className="flex size-8 items-center justify-center rounded-md border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
                    <CheckCircle2
                      className="size-4 text-amber-accent"
                      aria-hidden="true"
                    />
                  </span>
                  <p className="text-muted-foreground">
                    Proses pengerjaan{" "}
                    <span className="font-semibold text-foreground">
                      {processSteps.length} langkah
                    </span>{" "}
                    — lihat detail di bawah.
                  </p>
                </div>
              ) : null}

              {/* Action buttons */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <AddToInquiryButton
                  item={{
                    id: service.id,
                    type: "service",
                    name: service.name,
                    slug: service.slug,
                    image: service.image ?? null,
                    shortDescription: service.shortDescription ?? null,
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
              </div>

              {/* Trust line */}
              <div className="flex items-center gap-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
                <ShieldCheck
                  className="size-3.5 text-amber-accent"
                  aria-hidden="true"
                  strokeWidth={1.75}
                />
                <span>
                  Pengerjaan oleh teknisi berpengalaman CV. DUTA ENGINEERING —
                  sejak {siteConfig.establishedYear}.
                </span>
              </div>
            </div>
          </div>

          {/* ===== Full description ===== */}
          {service.description ? (
            <div className="mt-12 max-w-3xl">
              <div className="divider-amber mb-5">
                <span>Deskripsi Layanan</span>
              </div>
              <div className="prose prose-sm max-w-none sm:prose-base dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:leading-relaxed prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-amber-accent">
                {service.description
                  .split(/\n\n+/)
                  .map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
              </div>
            </div>
          ) : null}

          {/* ===== Process steps timeline ===== */}
          {processSteps.length > 0 ? (
            <div className="mt-12 max-w-3xl">
              <div className="divider-amber mb-6">
                <span>Proses Pengerjaan</span>
              </div>

              <ol className="relative flex flex-col gap-6 pl-2">
                {/* Vertical connector line */}
                <span
                  className="absolute left-[1.4rem] top-3 bottom-3 w-px bg-gradient-to-b from-[var(--accent-amber)]/50 via-border to-transparent"
                  aria-hidden="true"
                />

                {processSteps.map((step, idx) => (
                  <li
                    key={`${step.title}-${idx}`}
                    className="relative flex gap-4 sm:gap-5"
                  >
                    {/* Numbered circle */}
                    <span
                      className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent-amber)] bg-background text-sm font-bold tabular-nums text-amber-accent shadow-sm"
                      aria-hidden="true"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>

                    {/* Content */}
                    <div className="flex flex-1 flex-col gap-1.5 rounded-lg border border-border bg-card p-4 sm:p-5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                          Langkah {idx + 1}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-foreground sm:text-lg">
                        {step.title}
                      </h3>
                      {step.description ? (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {/* CTA back to catalog */}
          <div className="mt-10 flex justify-start">
            <Link href="/services" className="btn-outline-industrial">
              <ArrowRight
                className="size-4 rotate-180"
                aria-hidden="true"
              />
              Kembali ke layanan
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Related services ===== */}
      {related.length > 0 ? (
        <section
          className="border-t border-border bg-card/50 py-12 md:py-16"
          aria-label="Layanan terkait"
        >
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="LAYANAN TERKAIT"
                title="Layanan Lain yang Tersedia"
                description="Layanan repair, overhaul, lapping, dan manufacturing lain dari CV. DUTA ENGINEERING."
              />
              <Link
                href="/services"
                className="btn-outline-industrial shrink-0"
              >
                Lihat Semua Layanan
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <ServiceCard key={rel.id} service={rel} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
