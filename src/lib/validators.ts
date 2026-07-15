/**
 * Zod validation schemas for all API inputs.
 * Used by admin + public API routes to sanitize and validate input.
 * Never trust client input.
 */
import { z } from "zod";

// ===== Auth =====
export const loginSchema = z.object({
  email: z.string().email("Email tidak valid").max(120),
  password: z.string().min(6, "Password minimal 6 karakter").max(200),
});

// ===== Category =====
export const categorySchema = z.object({
  name: z.string().min(1, "Nama wajib").max(120),
  slug: z.string().min(1).max(160).regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan strip"),
  description: z.string().max(600).optional().nullable(),
  type: z.enum(["product", "service"]).default("product"),
  icon: z.string().max(60).optional().nullable(),
  order: z.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
});

// ===== Product =====
export const productSchema = z.object({
  name: z.string().min(1, "Nama wajib").max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan strip"),
  shortDescription: z.string().max(300).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  image: z.string().url("URL gambar tidak valid").max(1000).optional().nullable().or(z.literal("")),
  categoryId: z.string().max(60).optional().nullable(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
  brandEquivalent: z.string().max(200).optional().nullable(),
  specs: z
    .array(
      z.object({
        label: z.string().max(80),
        value: z.string().max(200),
      })
    )
    .max(20)
    .optional()
    .nullable(),
  images: z
    .array(z.string().url("URL gambar tidak valid").max(1000))
    .max(10)
    .optional()
    .nullable(),
});

// ===== Service =====
export const serviceSchema = z.object({
  name: z.string().min(1, "Nama wajib").max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan strip"),
  shortDescription: z.string().max(300).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  image: z.string().url("URL gambar tidak valid").max(1000).optional().nullable().or(z.literal("")),
  categoryId: z.string().max(60).optional().nullable(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
  processSteps: z
    .array(
      z.object({
        title: z.string().max(120),
        description: z.string().max(400),
      })
    )
    .max(15)
    .optional()
    .nullable(),
});

// ===== Company Profile =====
export const companyProfileSchema = z.object({
  name: z.string().min(1).max(200),
  tagline: z.string().max(300).optional().nullable(),
  about: z.string().max(5000).optional().nullable(),
  vision: z.string().max(2000).optional().nullable(),
  mission: z.string().max(2000).optional().nullable(),
  establishedYear: z.number().int().min(1900).max(2100),
  address: z.string().max(500).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  whatsapp: z.string().max(40).optional().nullable(),
  email: z.string().email().max(120).optional().nullable().or(z.literal("")),
  workingHours: z.string().max(120).optional().nullable(),
  mapEmbedUrl: z.string().max(1000).optional().nullable(),
});

// ===== Hero =====
export const heroSchema = z.object({
  headline: z.string().min(1).max(200),
  subheadline: z.string().max(500).optional().nullable(),
  primaryCtaText: z.string().min(1).max(60),
  primaryCtaHref: z.string().min(1).max(200),
  secondaryCtaText: z.string().max(60).optional().nullable(),
  secondaryCtaHref: z.string().max(200).optional().nullable(),
  badgeText: z.string().max(120).optional().nullable(),
});

// ===== Site Settings =====
export const siteSettingsSchema = z.object({
  siteName: z.string().min(1).max(120),
  logoText: z.string().min(1).max(60),
  whatsappNumber: z.string().max(30).optional().nullable(),
  email: z.string().email().max(120).optional().nullable().or(z.literal("")),
  address: z.string().max(500).optional().nullable(),
  metaTitle: z.string().max(180).optional().nullable(),
  metaDescription: z.string().max(400).optional().nullable(),
  metaKeywords: z.string().max(400).optional().nullable(),
  ogImage: z.string().url().max(1000).optional().nullable().or(z.literal("")),
});

// ===== Inquiry log =====
export const inquirySchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().max(60),
        type: z.enum(["product", "service"]),
        name: z.string().max(200),
        slug: z.string().max(200),
        qty: z.number().int().min(1).max(9999),
        image: z.string().max(1000).optional().nullable(),
        shortDescription: z.string().max(300).optional().nullable(),
      })
    )
    .min(1, "Keranjang tidak boleh kosong")
    .max(50),
  message: z.string().max(2000).optional().default(""),
  customerName: z.string().max(200).optional().default(""),
  customerCompany: z.string().max(200).optional().default(""),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type CompanyProfileInput = z.infer<typeof companyProfileSchema>;
export type HeroInput = z.infer<typeof heroSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
export type InquiryInput = z.infer<typeof inquirySchema>;

// ===== FAQ =====
export const faqSchema = z.object({
  question: z.string().min(1, "Pertanyaan wajib").max(300),
  answer: z.string().min(1, "Jawaban wajib").max(2000),
  category: z.enum(["umum", "produk", "layanan", "inquiry"]).default("umum"),
  order: z.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
});

// ===== Industry Served =====
export const industryServedSchema = z.object({
  name: z.string().min(1, "Nama wajib").max(120),
  slug: z.string().min(1).max(160).regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan strip"),
  description: z.string().max(500).optional().nullable(),
  icon: z.string().max(60).optional().nullable(),
  order: z.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
});

// ===== Testimonial =====
export const testimonialSchema = z.object({
  name: z.string().min(1, "Nama wajib").max(120),
  company: z.string().max(120).optional().nullable(),
  position: z.string().max(120).optional().nullable(),
  content: z.string().min(1, "Konten testimoni wajib").max(1000),
  rating: z.number().int().min(1).max(5).default(5),
  active: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
});

export type FaqInput = z.infer<typeof faqSchema>;
export type IndustryServedInput = z.infer<typeof industryServedSchema>;
export type TestimonialInput = z.infer<typeof testimonialSchema>;
