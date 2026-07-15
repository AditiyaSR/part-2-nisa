import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Prisma } from "@prisma/client";
import {
  ArrowRight,
  CircleDot,
  Cog,
  Eye,
  Factory,
  Fan,
  FileText,
  FlaskConical,
  Flame,
  Fuel,
  Hammer,
  MessageSquareText,
  Package,
  Sparkles,
  Target,
  Truck,
  UtensilsCrossed,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { db } from "@/lib/db";
import { parseProcessSteps, parseSpecs } from "@/lib/api-helpers";
import { siteConfig } from "@/config/site";
import type {
  Category,
  CompanyProfile,
  Faq,
  HeroSection as HeroSectionData,
  IndustryServed,
  Product,
  Service,
  SiteSettings,
} from "@/types";
import { HeroSection } from "@/components/public/hero-section";
import { TrustBar } from "@/components/public/trust-bar";
import { SectionHeading } from "@/components/public/section-heading";
import { ProductCard } from "@/components/public/product-card";
import { ServiceCard } from "@/components/public/service-card";
import { CtaBand } from "@/components/public/cta-band";
import { AnimatedStats } from "@/components/public/animated-stats";
import { FaqAccordion } from "@/components/public/faq-accordion";

/**
 * Homepage — server component.
 *
 * Fetches all data server-side directly via the Prisma client (no API
 * waterfalls). Specs & processSteps JSON fields are parsed before passing
 * to client cards.
 *
 * Sections:
 *  1. Hero
 *  2. Trust bar
 *  3. Company profile (about + image + vision/mission cards + big year)
 *  4. Capabilities (what we do)
 *  5. Featured products
 *  6. Featured services
 *  7. Process / how we work (4-step timeline)
 *  8. Industries served
 *  9. FAQ
 * 10. Categories showcase
 * 11. CTA band
 */

// ===== Static capability data (from real brief — not invented) =====
const capabilities: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: CircleDot,
    title: "Mechanical Seal",
    description:
      "Mechanical seal Made in Japan, single spring, multi spring, wave spring, metal bellow, dan cartridge.",
  },
  {
    icon: Fan,
    title: "Industrial Pump",
    description:
      "Industrial pump, gear motor, mono pump, dan dosing pump untuk berbagai aplikasi industri.",
  },
  {
    icon: Wrench,
    title: "Repair & Overhaul",
    description:
      "Repair mechanical seal, lapping, repair pump, dan overhaul pompa industri.",
  },
  {
    icon: Cog,
    title: "Pembuatan Spare Part",
    description:
      "Pembuatan impeller, shaft, dan spare part mesin-mesin industri sesuai sample atau drawing.",
  },
  {
    icon: Flame,
    title: "Welding Alloys",
    description:
      "Welding alloys untuk kebutuhan repair dan maintenance komponen mesin industri.",
  },
  {
    icon: Sparkles,
    title: "Lapping",
    description:
      "Lapping face mechanical seal untuk mencapai kepresisian permukaan sealing yang optimal.",
  },
];

// ===== Static process timeline (from real brief) =====
const processSteps: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: MessageSquareText,
    title: "Inquiry",
    description:
      "Kirim inquiry via WhatsApp atau form kontak dengan kebutuhan spesifikasi Anda.",
  },
  {
    icon: FileText,
    title: "Penawaran",
    description:
      "Tim teknis memberikan penawaran spesifikasi, equivalent, dan harga sesuai kebutuhan.",
  },
  {
    icon: Cog,
    title: "Pengerjaan",
    description:
      "Manufacturing atau repair dilakukan sesuai standar engineering dengan toleransi yang tepat.",
  },
  {
    icon: Truck,
    title: "QC & Delivery",
    description:
      "Quality control, lapping, dan pengiriman barang yang siap digunakan di operasional pabrik.",
  },
];

// ===== Category icon lookup by stored `icon` string =====
const categoryIconMap: Record<string, LucideIcon> = {
  CircleDot,
  Fan,
  Cog,
  Flame,
  Wrench,
  Hammer,
  Package,
};

// ===== Industry icon lookup by stored `icon` string =====
const industryIconMap: Record<string, LucideIcon> = {
  Factory,
  FlaskConical,
  UtensilsCrossed,
  Fuel,
  Zap,
  FileText,
  Package,
  Cog,
  Wrench,
};

// ===== DB → typed public model mappers =====
type ProductWithCategory = Prisma.ProductGetPayload<{ include: { category: true } }>;
type ServiceWithCategory = Prisma.ServiceGetPayload<{ include: { category: true } }>;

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

// ===== Split mission text into list items =====
function splitMission(mission: string | null | undefined): string[] {
  if (!mission) return [];
  return mission
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export default async function HomePage() {
  // Parallel fetch — no API waterfalls.
  const [
    heroRow,
    companyProfileRow,
    siteSettingsRow,
    productRows,
    serviceRows,
    productCategories,
    productCount,
    serviceCount,
    categoryCount,
    faqRows,
    industryRows,
  ] = await Promise.all([
    db.heroSection.findUnique({ where: { id: "singleton" } }),
    db.companyProfile.findUnique({ where: { id: "singleton" } }),
    db.siteSettings.findUnique({ where: { id: "singleton" } }),
    db.product.findMany({
      where: { active: true, featured: true },
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 6,
    }),
    db.service.findMany({
      where: { active: true, featured: true },
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
    db.category.findMany({
      where: { type: "product", active: true },
      orderBy: { order: "asc" },
    }),
    db.product.count(),
    db.service.count(),
    db.category.count(),
    db.faq.findMany({
      where: { active: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
    db.industryServed.findMany({
      where: { active: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
  ]);

  // Type-coerce singletons (DB returns Prisma types — align to public types).
  const hero: HeroSectionData | null = heroRow
    ? {
        id: heroRow.id,
        headline: heroRow.headline,
        subheadline: heroRow.subheadline,
        primaryCtaText: heroRow.primaryCtaText,
        primaryCtaHref: heroRow.primaryCtaHref,
        secondaryCtaText: heroRow.secondaryCtaText,
        secondaryCtaHref: heroRow.secondaryCtaHref,
        badgeText: heroRow.badgeText,
      }
    : null;

  const companyProfile: CompanyProfile | null = companyProfileRow
    ? {
        id: companyProfileRow.id,
        name: companyProfileRow.name,
        tagline: companyProfileRow.tagline,
        about: companyProfileRow.about,
        vision: companyProfileRow.vision,
        mission: companyProfileRow.mission,
        establishedYear: companyProfileRow.establishedYear,
        address: companyProfileRow.address,
        phone: companyProfileRow.phone,
        whatsapp: companyProfileRow.whatsapp,
        email: companyProfileRow.email,
        workingHours: companyProfileRow.workingHours,
        mapEmbedUrl: companyProfileRow.mapEmbedUrl,
      }
    : null;

  const siteSettings: SiteSettings | null = siteSettingsRow
    ? {
        id: siteSettingsRow.id,
        siteName: siteSettingsRow.siteName,
        logoText: siteSettingsRow.logoText,
        whatsappNumber: siteSettingsRow.whatsappNumber,
        email: siteSettingsRow.email,
        address: siteSettingsRow.address,
        metaTitle: siteSettingsRow.metaTitle,
        metaDescription: siteSettingsRow.metaDescription,
        metaKeywords: siteSettingsRow.metaKeywords,
        ogImage: siteSettingsRow.ogImage,
      }
    : null;

  const products = productRows.map(mapProduct);
  const services = serviceRows.map(mapService);

  const faqs: Faq[] = faqRows.map((row) => ({
    id: row.id,
    question: row.question,
    answer: row.answer,
    category: row.category,
    order: row.order,
    active: row.active,
  }));

  const industries: IndustryServed[] = industryRows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    icon: row.icon,
    order: row.order,
    active: row.active,
  }));

  const whatsappNumber =
    siteSettings?.whatsappNumber || siteConfig.whatsappNumber;

  const establishedYear =
    companyProfile?.establishedYear || siteConfig.establishedYear;

  // Stats for AnimatedStats section — uses catalog counts + years of operation.
  // Note: icons are passed as string keys (see AnimatedStats ICON_MAP) because
  // Lucide icon components are functions and cannot cross the server→client
  // RSC boundary.
  const yearsOfExperience = establishedYear
    ? Math.max(0, new Date().getFullYear() - establishedYear)
    : 0;

  const animatedStats = [
    {
      label: "Tahun Pengalaman",
      value: yearsOfExperience,
      suffix: "+",
      icon: "CalendarClock" as const,
    },
    {
      label: "Produk",
      value: productCount,
      icon: "Package" as const,
    },
    {
      label: "Layanan",
      value: serviceCount,
      icon: "Wrench" as const,
    },
    {
      label: "Kategori",
      value: categoryCount,
      icon: "FolderTree" as const,
    },
  ];

  const aboutFirstParagraph = (companyProfile?.about || "")
    .split(/\n\n/)[0]
    .trim();

  const missionItems = splitMission(companyProfile?.mission);

  return (
    <>
      {/* ===== 1. Hero ===== */}
      <HeroSection hero={hero} whatsappNumber={whatsappNumber} />

      {/* ===== 2. Trust bar ===== */}
      <TrustBar />

      {/* ===== 3. Company profile ===== */}
      <section className="py-16 md:py-24" aria-label="Tentang CV. DUTA ENGINEERING">
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            eyebrow="TENTANG KAMI"
            title="Mitra Engineering Industri Sejak 2003"
            description={
              aboutFirstParagraph ||
              "CV. DUTA ENGINEERING — General Supplier and Contractor sejak tahun 2003."
            }
          />

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
            {/* Left: stat + vision/mission */}
            <div className="flex flex-col gap-6">
              <div className="flex items-end gap-4 border-l-2 border-[var(--accent-amber)] pl-5">
                <span className="text-5xl font-bold leading-none tracking-tight text-foreground sm:text-6xl">
                  {establishedYear}
                </span>
                <span className="pb-1 text-sm text-muted-foreground">
                  Tahun mulai berkerjasama
                  <br />
                  dengan industri
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Vision */}
                <div className="industrial-card flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                      <Eye
                        className="size-4 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
                      Visi
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {companyProfile?.vision ||
                      "Menjadi mitra terpercaya bagi perusahaan industri dalam penyediaan komponen, mesin, dan layanan repair & maintenance."}
                  </p>
                </div>

                {/* Mission */}
                <div className="industrial-card flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-md border border-border bg-muted">
                      <Target
                        className="size-4 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-foreground">
                      Misi
                    </h3>
                  </div>
                  {missionItems.length > 0 ? (
                    <ul className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
                      {missionItems.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--accent-amber)]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Menyediakan komponen, mesin, dan layanan repair sesuai
                      kebutuhan customer.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right: framed image */}
            <div className="relative">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                <Image
                  src="/images/about-workshop.png"
                  alt="Workshop CV. DUTA ENGINEERING — mekanik sedang melakukan repair dan assembly komponen mesin industri"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-primary/30 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>

              {/* Floating amber-tag chip */}
              <div className="absolute -bottom-4 right-4 inline-flex items-center gap-2 rounded-md border border-border bg-background/95 px-3 py-2 shadow-md backdrop-blur">
                <CircleDot
                  className="size-4 text-amber-accent"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-foreground">
                  Mechanical Seal Made in Japan
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-start">
            <Link href="/about" className="btn-outline-industrial">
              Selengkapnya tentang kami
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== 3b. Animated stats — "Angka yang Berbicara" ===== */}
      <section
        className="border-y border-border bg-card/50 py-16 md:py-24"
        aria-label="Statistik performa CV. DUTA ENGINEERING"
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            eyebrow="PERFORMANCE"
            title="Angka yang Berbicara"
            description="Pengalaman, katalog produk, layanan, dan kategori yang kami sediakan untuk mendukung operasional industri."
          />

          <div className="mt-10">
            <AnimatedStats stats={animatedStats} />
          </div>
        </div>
      </section>

      {/* ===== 4. Capabilities ===== */}
      <section
        className="border-y border-border bg-card/50 py-16 md:py-24"
        aria-label="Bidang usaha CV. DUTA ENGINEERING"
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            eyebrow="BIDANG USAHA"
            title="Supplier, Pembuatan, Repair & Maintenance"
            description="Lingkup usaha CV. DUTA ENGINEERING mencakup penyediaan komponen, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri."
          />

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="industrial-card flex flex-col gap-3 p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-md border border-border bg-background">
                  <Icon
                    className="size-5 text-amber-accent"
                    aria-hidden="true"
                  />
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 5. Featured products ===== */}
      {products.length > 0 ? (
        <section
          className="py-16 md:py-24"
          aria-label="Produk unggulan CV. DUTA ENGINEERING"
        >
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="PRODUK UNGGULAN"
                title="Mechanical Seal & Industrial Pump"
                description="Pilihan produk unggulan kami — mechanical seal, pompa industri, dan spare part mesin yang siap mendukung operasional pabrik."
              />
              <Link
                href="/products"
                className="btn-outline-industrial shrink-0"
              >
                Lihat Semua Produk
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ===== 6. Featured services ===== */}
      {services.length > 0 ? (
        <section
          className="border-y border-border bg-card/50 py-16 md:py-24"
          aria-label="Layanan unggulan CV. DUTA ENGINEERING"
        >
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="LAYANAN"
                title="Repair, Overhaul & Manufacturing"
                description="Layanan repair mechanical seal, lapping, repair & overhaul pompa, serta pembuatan mechanical seal equivalent dan custom."
              />
              <Link
                href="/services"
                className="btn-outline-industrial shrink-0"
              >
                Lihat Semua Layanan
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ===== 7. Process / how we work ===== */}
      <section
        className="py-16 md:py-24"
        aria-label="Alur kerja CV. DUTA ENGINEERING"
      >
        <div className="container mx-auto px-4 md:px-6">
          <SectionHeading
            align="center"
            eyebrow="ALUR KERJA"
            title="Dari Inquiry hingga Delivery"
            description="Proses kerja yang transparan — dari menerima inquiry, memberikan penawaran teknis, pengerjaan di workshop, hingga quality control dan pengiriman."
          />

          <ol className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {processSteps.map(({ icon: Icon, title, description }, idx) => (
              <li
                key={title}
                className="relative flex flex-col gap-4 rounded-lg border border-border bg-card p-6"
              >
                {/* Numbered circle + icon */}
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-md border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10">
                    <Icon
                      className="size-5 text-amber-accent"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-3xl font-bold leading-none text-foreground/15 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <h3 className="text-base font-semibold text-foreground">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>

                {/* Connector arrow (desktop only, between cards) */}
                {idx < processSteps.length - 1 ? (
                  <span
                    className="absolute -right-3 top-1/2 hidden size-6 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-muted-foreground lg:flex"
                    aria-hidden="true"
                  >
                    <ArrowRight className="size-3.5" />
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== 8. Industries served ===== */}
      {industries.length > 0 ? (
        <section
          className="border-y border-border bg-card/50 py-16 md:py-24"
          aria-label="Industri yang dilayani CV. DUTA ENGINEERING"
        >
          <div className="container mx-auto px-4 md:px-6">
            <SectionHeading
              eyebrow="INDUSTRI YANG KAMI LAYANI"
              title="Mitra Engineering Lintas Industri"
              description="CV. DUTA ENGINEERING telah berkerjasama dengan berbagai sektor industri sejak tahun 2003."
            />

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
              {industries.map((ind) => {
                const Icon = industryIconMap[ind.icon || ""] ?? Factory;
                return (
                  <article
                    key={ind.id}
                    className="industrial-card group flex flex-col items-center gap-3 p-5 text-center"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/10 transition-colors group-hover:border-[var(--accent-amber)]/60">
                      <Icon
                        className="size-5 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-sm font-semibold text-foreground">
                        {ind.name}
                      </h3>
                      {ind.description ? (
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {ind.description}
                        </p>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ===== 9. FAQ ===== */}
      {faqs.length > 0 ? (
        <section
          className="py-16 md:py-24"
          aria-label="Pertanyaan umum CV. DUTA ENGINEERING"
        >
          <div className="container mx-auto px-4 md:px-6">
            <SectionHeading
              align="center"
              eyebrow="PERTANYAAN UMUM"
              title="Hal yang Sering Ditanyakan"
              description="Pertanyaan umum seputar produk, layanan, dan proses inquiry CV. DUTA ENGINEERING."
            />

            <FaqAccordion
              faqs={faqs}
              whatsappUrl={`https://wa.me/${whatsappNumber}`}
            />
          </div>
        </section>
      ) : null}

      {/* ===== 10. Categories showcase ===== */}
      {productCategories.length > 0 ? (
        <section
          className="border-t border-border bg-card/50 py-16 md:py-24"
          aria-label="Kategori produk"
        >
          <div className="container mx-auto px-4 md:px-6">
            <SectionHeading
              eyebrow="KATEGORI"
              title="Jelajahi Katalog"
              description="Jelajahi produk kami berdasarkan kategori — mechanical seal, pompa industri, spare part, hingga welding alloys."
            />

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {productCategories.map((cat) => {
                const Icon = categoryIconMap[cat.icon || ""] ?? Package;
                return (
                  <Link
                    key={cat.id}
                    href={`/products?category=${encodeURIComponent(cat.slug)}`}
                    className="industrial-card group flex flex-col gap-4 p-6"
                  >
                    <span className="flex size-11 items-center justify-center rounded-md border border-border bg-background">
                      <Icon
                        className="size-5 text-amber-accent"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="text-base font-semibold text-foreground">
                        {cat.name}
                      </h3>
                      {cat.description ? (
                        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {cat.description}
                        </p>
                      ) : null}
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-amber-accent">
                      Lihat produk
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ===== 9. CTA band ===== */}
      <CtaBand />
    </>
  );
}
