import * as React from "react";
import { Prisma } from "@prisma/client";
import {
  CircleDot,
  Cog,
  Fan,
  Flame,
  Hammer,
  Package,
  Wrench,
  Factory,
  FlaskConical,
  Fuel,
  Zap,
  FileText,
  UtensilsCrossed,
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
  Testimonial,
} from "@/types";
import { HomeSections } from "@/components/public/home-sections";

/**
 * Homepage — server component.
 *
 * Fetches all data server-side directly via the Prisma client (no API
 * waterfalls). Specs & processSteps JSON fields are parsed before passing
 * to the client-side HomeSections component which handles scroll-reveal
 * animations and interactive features.
 */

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
    testimonialRows,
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
    db.testimonial.findMany({
      where: { active: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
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

  const testimonials: Testimonial[] = testimonialRows.map((row) => ({
    id: row.id,
    name: row.name,
    company: row.company,
    position: row.position,
    content: row.content,
    rating: row.rating,
    active: row.active,
    order: row.order,
  }));

  const siteName = siteSettings?.siteName || siteConfig.siteName;
  const siteDescription =
    siteSettings?.metaDescription ||
    "CV. DUTA ENGINEERING — General Supplier and Contractor. Mechanical Seal Made in Japan, Industrial Pump, Repair & Overhaul, Spare Part Mesin Industri sejak 2003.";

  // JSON-LD structured data: Organization + WebSite
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    description: siteDescription,
    url: siteConfig.url,
    telephone: siteSettings?.whatsappNumber || siteConfig.whatsappNumber,
    email: siteSettings?.email || siteConfig.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Surabaya",
      addressCountry: "ID",
      streetAddress: siteSettings?.address || siteConfig.address,
    },
    foundingDate: String(
      companyProfile?.establishedYear || siteConfig.establishedYear
    ),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: siteConfig.url,
    description: siteDescription,
    inLanguage: "id-ID",
  };

  return (
    <>
      {/* JSON-LD Structured Data: Organization + WebSite */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd),
        }}
      />

      <HomeSections
        hero={hero}
        companyProfile={companyProfile}
        siteSettings={siteSettings}
        products={products}
        services={services}
        productCategories={productCategories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          type: c.type as Category["type"],
          icon: c.icon,
          order: c.order,
          active: c.active,
        }))}
        productCount={productCount}
        serviceCount={serviceCount}
        categoryCount={categoryCount}
        faqs={faqs}
        industries={industries}
        testimonials={testimonials}
      />
    </>
  );
}
