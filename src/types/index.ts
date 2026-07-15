/**
 * Shared TypeScript types — mirror Prisma models but trimmed for client use.
 * Kept consistent with Prisma schema and API responses.
 */

export type CategoryType = "product" | "service";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  type: CategoryType;
  icon?: string | null;
  order: number;
  active: boolean;
}

export interface SpecPair {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  image?: string | null;
  images?: string[] | null;
  categoryId?: string | null;
  category?: Category | null;
  featured: boolean;
  active: boolean;
  order: number;
  specs?: SpecPair[] | null;
  brandEquivalent?: string | null;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  image?: string | null;
  categoryId?: string | null;
  category?: Category | null;
  featured: boolean;
  active: boolean;
  order: number;
  processSteps?: ProcessStep[] | null;
}

export interface CompanyProfile {
  id: string;
  name: string;
  tagline?: string | null;
  about?: string | null;
  vision?: string | null;
  mission?: string | null;
  establishedYear: number;
  address?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  workingHours?: string | null;
  mapEmbedUrl?: string | null;
}

export interface HeroSection {
  id: string;
  headline: string;
  subheadline?: string | null;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText?: string | null;
  secondaryCtaHref?: string | null;
  badgeText?: string | null;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  logoText: string;
  whatsappNumber?: string | null;
  email?: string | null;
  address?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string | null;
  ogImage?: string | null;
}

// ===== Cart =====
export interface CartItem {
  id: string;          // produk atau layanan id
  type: "product" | "service";
  name: string;
  slug: string;
  qty: number;
  image?: string | null;
  shortDescription?: string | null;
}

// ===== API helpers =====
export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

// ===== Admin auth =====
export interface AdminUserPublic {
  id: string;
  email: string;
  name: string;
  role: string;
}

// ===== FAQ =====
export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  active: boolean;
}

// ===== Industry Served =====
export interface IndustryServed {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  order: number;
  active: boolean;
}

// ===== Testimonial =====
export interface Testimonial {
  id: string;
  name: string;
  company?: string | null;
  position?: string | null;
  content: string;
  rating: number;
  active: boolean;
  order: number;
}
