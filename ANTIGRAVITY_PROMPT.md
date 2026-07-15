# FULL PROMPT — CV. DUTA ENGINEERING B2B Website (Next.js 16 + Prisma Headless CMS)

> Paste this entire document into Google Antigravity. It contains the complete project specification, all critical foundational code, build steps, and deployment instructions. Build the project exactly as described, then deploy.

---

## 0. ROLE & OBJECTIVE

You are a senior full-stack engineer. Build a **production-grade B2B marketing + catalog website** for **CV. DUTA ENGINEERING**, an Indonesian general supplier & contractor specializing in **mechanical seals, industrial pumps, and industrial machine spare parts** (established 2003).

**Hard rules:**
- Do NOT abbreviate code. Every file must be complete and runnable.
- Do NOT fabricate company data — use ONLY the seed data provided in this prompt.
- Use **Bahasa Indonesia** for all user-facing copy (labels, buttons, descriptions, FAQ, testimonials).
- Use the **industrial dark-navy + charcoal + white + amber** theme. **NEVER use indigo or blue-purple gradients.**
- All pages must be **responsive** (mobile-first) with a **sticky footer**.
- Prefer **shadcn/ui (New York)** components over custom builds.
- Use **Lucide React** icons only.
- Code must be **Windows PowerShell compatible** (no bash-only syntax in scripts).

---

## 1. TECH STACK (NON-NEGOTIABLE)

| Layer | Technology |
|---|---|
| Framework | **Next.js 16** (App Router, RSC) |
| Language | **TypeScript 5** (strict) |
| Styling | **Tailwind CSS 4** (OKLCH custom theme) |
| UI | **shadcn/ui (New York)** + **Lucide React** |
| Database | **Prisma ORM** with **SQLite** (file-based, no external DB server needed) |
| State | **Zustand** (+ persist for cart/recently-viewed/compare) |
| Forms | **react-hook-form** + **Zod** |
| Animations | **Framer Motion** |
| Auth | Custom session (bcryptjs + httpOnly cookie + `AdminSession` table, 7-day TTL) |
| Checkout | **WhatsApp `wa.me` deep link** (no payment gateway — pure B2B inquiry) |
| Output | `output: "standalone"` for containerized deployment |

### Install command
```bash
bun add next@^16.1.1 react@^19 react-dom@^19 typescript@^5 \
  prisma@^6.11.1 @prisma/client@^6.11.1 \
  tailwindcss@^4 @tailwindcss/postcss@^4 tw-animate-css@^1.3.5 \
  @radix-ui/react-accordion @radix-ui/react-alert-dialog @radix-ui/react-avatar \
  @radix-ui/react-checkbox @radix-ui/react-collapsible @radix-ui/react-dialog \
  @radix-ui/react-dropdown-menu @radix-ui/react-hover-card @radix-ui/react-label \
  @radix-ui/react-popover @radix-ui/react-progress @radix-ui/react-radio-group \
  @radix-ui/react-scroll-area @radix-ui/react-select @radix-ui/react-separator \
  @radix-ui/react-slider @radix-ui/react-slot @radix-ui/react-switch \
  @radix-ui/react-tabs @radix-ui/react-toast @radix-ui/react-toggle \
  @radix-ui/react-toggle-group @radix-ui/react-tooltip @radix-ui/react-navigation-menu \
  @radix-ui/react-menubar @radix-ui/react-context-menu @radix-ui/react-aspect-ratio \
  lucide-react@^0.525.0 class-variance-authority clsx tailwind-merge \
  zustand@^5.0.6 zod@^4.0.2 react-hook-form@^7.60.0 @hookform/resolvers@^5.1.1 \
  framer-motion@^12.23.2 next-themes@^0.4.6 sonner@^2.0.6 \
  bcryptjs@^3.0.3 @types/bcryptjs \
  cmdk embla-carousel-react input-otp react-resizable-panels vaul \
  date-fns uuid sharp recharts

bun add -d @types/react@^19 @types/react-dom@^19 bun-types eslint@^9 eslint-config-next@^16.1.1
```

---

## 2. PROJECT STRUCTURE (build exactly this tree)

```
project-root/
├── prisma/
│   ├── schema.prisma              # Full schema (section 4)
│   ├── seed.ts                    # Real company data (section 5)
│   ├── seed-testimonials.ts       # 4 testimonials
│   └── seed-faq-industries.ts     # 8 FAQs + 6 industries
├── public/
│   ├── images/                    # hero, products, about, cta PNGs (generate via AI)
│   ├── logo.svg
│   └── icon.svg
├── src/
│   ├── config/site.ts             # Centralized config (section 3)
│   ├── lib/
│   │   ├── db.ts                  # Prisma singleton client
│   │   ├── auth.ts                # bcrypt + session (section 6)
│   │   ├── security.ts            # Security headers (section 6)
│   │   ├── whatsapp.ts            # wa.me URL builder (section 6)
│   │   ├── validators.ts          # Zod schemas for all inputs
│   │   ├── api-helpers.ts         # ok/err/handleError/requireAdmin helpers
│   │   └── utils.ts               # cn() helper
│   ├── types/index.ts             # TS types mirroring Prisma
│   ├── stores/
│   │   ├── cart.ts                # Zustand + persist (section 6)
│   │   ├── compare.ts             # Zustand + persist (max 3 products)
│   │   └── recently-viewed.ts     # Zustand + persist (max 10)
│   ├── hooks/
│   │   ├── use-mobile.ts
│   │   └── use-toast.ts
│   ├── components/
│   │   ├── ui/                    # shadcn/ui full set (button, card, dialog, sheet, etc.)
│   │   ├── theme-provider.tsx
│   │   ├── layout/
│   │   │   ├── site-header.tsx    # sticky nav + glassmorphism on scroll + cart badge
│   │   │   ├── site-footer.tsx    # CTA band + accent stripe + animated links + sticky bottom
│   │   │   ├── cart-drawer.tsx    # slide-over cart with WhatsApp checkout
│   │   │   ├── compare-bar.tsx    # floating compare bar (up to 3)
│   │   │   ├── theme-toggle.tsx   # light/dark/system
│   │   │   ├── navbar-search.tsx  # cmdk search dropdown
│   │   │   ├── back-to-top.tsx
│   │   │   └── cookie-consent.tsx
│   │   ├── public/
│   │   │   ├── hero-section.tsx           # particles + char-by-char headline + parallax
│   │   │   ├── product-card.tsx           # amber glow hover + image zoom
│   │   │   ├── service-card.tsx
│   │   │   ├── product-filters.tsx        # category + search + sort
│   │   │   ├── service-filters.tsx
│   │   │   ├── add-to-inquiry-button.tsx
│   │   │   ├── compare-button.tsx
│   │   │   ├── faq-accordion.tsx
│   │   │   ├── testimonials-section.tsx   # carousel auto-rotate
│   │   │   ├── testimonial-card.tsx
│   │   │   ├── animated-stats.tsx         # count-up + pulsing amber border
│   │   │   ├── trust-bar.tsx
│   │   │   ├── section-heading.tsx
│   │   │   ├── breadcrumbs.tsx
│   │   │   ├── empty-state.tsx
│   │   │   ├── skeleton-grid.tsx
│   │   │   ├── scroll-reveal.tsx          # Intersection Observer + Framer Motion
│   │   │   ├── home-sections.tsx          # client wrapper animating all homepage sections
│   │   │   ├── product-detail-client.tsx  # animated product detail
│   │   │   ├── recently-viewed.tsx
│   │   │   ├── record-product-view.tsx
│   │   │   ├── cta-band.tsx
│   │   │   └── contact-form.tsx
│   │   └── admin/
│   │       ├── admin-shell.tsx            # sidebar + topbar layout
│   │       ├── product-form.tsx
│   │       ├── service-form.tsx
│   │       ├── category-form.tsx
│   │       ├── faq-form.tsx
│   │       ├── industry-form.tsx
│   │       ├── testimonial-form.tsx
│   │       ├── hero-form.tsx
│   │       ├── company-profile-form.tsx
│   │       ├── site-settings-form.tsx
│   │       ├── inquiry-detail-dialog.tsx
│   │       ├── inquiry-chart.tsx          # CSS bar chart (6 months)
│   │       ├── popular-products.tsx       # top 5 inquired
│   │       └── delete-button.tsx
│   ├── app/
│   │   ├── layout.tsx             # Geist font + ThemeProvider + Toaster (section 7)
│   │   ├── globals.css            # Industrial OKLCH theme (section 8)
│   │   ├── robots.ts              # dynamic robots.txt
│   │   ├── sitemap.ts             # dynamic sitemap.xml
│   │   ├── manifest.ts            # PWA manifest
│   │   ├── (public)/
│   │   │   ├── layout.tsx         # header + footer wrapper
│   │   │   ├── page.tsx           # homepage (13 sections)
│   │   │   ├── products/page.tsx
│   │   │   ├── products/[slug]/page.tsx
│   │   │   ├── products/[slug]/not-found.tsx
│   │   │   ├── services/page.tsx
│   │   │   ├── services/[slug]/page.tsx
│   │   │   ├── services/[slug]/not-found.tsx
│   │   │   ├── about/page.tsx
│   │   │   └── contact/page.tsx
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   └── (protected)/
│   │   │       ├── layout.tsx     # auth guard
│   │   │       ├── page.tsx       # dashboard (stats + chart + popular)
│   │   │       ├── products/{,new,[id]}/page.tsx
│   │   │       ├── services/{,new,[id]}/page.tsx
│   │   │       ├── categories/{,new,[id]}/page.tsx
│   │   │       ├── faqs/{,new,[id]}/page.tsx
│   │   │       ├── industries/{,new,[id]}/page.tsx
│   │   │       ├── testimonials/{,new,[id]}/page.tsx
│   │   │       ├── inquiries/page.tsx
│   │   │       ├── hero/page.tsx
│   │   │       ├── profile/page.tsx
│   │   │       └── settings/page.tsx
│   │   └── api/
│   │       ├── public/{products,products/[slug],services,services/[slug],categories,hero,company-profile,site-settings,faqs,industries,testimonials,search,inquiry}/route.ts
│   │       ├── auth/{login,logout,me}/route.ts
│   │       └── admin/{products,products/[id],services,services/[id],categories,categories/[id],faqs,faqs/[id],industries,industries/[id],testimonials,testimonials/[id],hero,company-profile,site-settings,inquiries,inquiries/[id],inquiries/export,stats,stats/chart-data}/route.ts
│   └── ...
├── next.config.ts                 # section 9
├── tailwind.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── components.json                # shadcn config
├── eslint.config.mjs
├── .env                           # DATABASE_URL, NEXT_PUBLIC_*
├── package.json
└── Dockerfile                     # section 12
```

---

## 3. CENTRALIZED SITE CONFIG — `src/config/site.ts`

```typescript
export const siteConfig = {
  name: "CV. DUTA ENGINEERING",
  legalName: "CV. DUTA ENGINEERING",
  shortName: "DUTA ENGINEERING",
  tagline: "General Supplier & Contractor — Mechanical Seal, Pump & Industrial Machinery",
  description:
    "CV. DUTA ENGINEERING — supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri sejak tahun 2003. Mechanical Seal Made in Japan, Industrial Pump, Repair & Overhaul, Spare Part Mesin Industri.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://dutaengineering.example",
  establishedYear: 2003,
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@dutaengineering.example",
  address: "Indonesia",
  workingHours: "Senin – Jumat, 08.00 – 17.00 WIB",
  nav: [
    { label: "Beranda", href: "/" },
    { label: "Produk", href: "/products" },
    { label: "Layanan", href: "/services" },
    { label: "Tentang", href: "/about" },
    { label: "Kontak", href: "/contact" },
  ],
  social: { instagram: "", linkedin: "", facebook: "" },
} as const;

export type SiteConfig = typeof siteConfig;
```

---

## 4. DATABASE SCHEMA — `prisma/schema.prisma`

> Prisma acts as the **Headless CMS** layer (replaces Sanity.io). All content is editable via /admin.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// ===== ADMIN / AUTH =====
model AdminUser {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String
  passwordHash String
  role         String   @default("admin") // admin | editor
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  sessions     AdminSession[]
}

model AdminSession {
  id        String   @id @default(cuid())
  token     String   @unique
  adminId   String
  expiresAt DateTime
  createdAt DateTime @default(now())
  admin     AdminUser @relation(fields: [adminId], references: [id], onDelete: Cascade)
  @@index([adminId])
}

// ===== CATALOG =====
model Category {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique
  description String?
  type        String    @default("product") // product | service
  icon        String?
  order       Int       @default(0)
  active      Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  products    Product[]
  services    Service[]
}

model Product {
  id               String    @id @default(cuid())
  name             String
  slug             String    @unique
  shortDescription String?
  description      String?
  image            String?
  categoryId       String?
  featured         Boolean   @default(false)
  active           Boolean   @default(true)
  order            Int       @default(0)
  specs            String?   // JSON string of key-value spec pairs
  brandEquivalent  String?
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
  category         Category? @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  @@index([categoryId])
  @@index([active])
  @@index([featured])
}

model Service {
  id               String    @id @default(cuid())
  name             String
  slug             String    @unique
  shortDescription String?
  description      String?
  image            String?
  categoryId       String?
  featured         Boolean   @default(false)
  active           Boolean   @default(true)
  order            Int       @default(0)
  processSteps     String?   // JSON string of process step array
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
  category         Category? @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  @@index([categoryId])
  @@index([active])
  @@index([featured])
}

// ===== CONTENT / CMS =====
model CompanyProfile {
  id              String   @id @default("singleton")
  name            String   @default("CV. DUTA ENGINEERING")
  tagline         String?
  about           String?
  vision          String?
  mission         String?
  establishedYear Int      @default(2003)
  address         String?
  phone           String?
  whatsapp        String?
  email           String?
  workingHours    String?
  mapEmbedUrl     String?
  updatedAt       DateTime @updatedAt
}

model HeroSection {
  id               String   @id @default("singleton")
  headline         String
  subheadline      String?
  primaryCtaText   String   @default("Request Inquiry")
  primaryCtaHref   String   @default("/products")
  secondaryCtaText String?
  secondaryCtaHref String?
  badgeText        String?
  updatedAt        DateTime @updatedAt
}

model SiteSettings {
  id             String   @id @default("singleton")
  siteName       String   @default("CV. DUTA ENGINEERING")
  logoText       String   @default("DUTA ENGINEERING")
  whatsappNumber String?
  email          String?
  address        String?
  metaTitle      String?
  metaDescription String?
  metaKeywords   String?
  ogImage        String?
  updatedAt      DateTime @updatedAt
}

model InquiryLog {
  id        String   @id @default(cuid())
  items     String   // JSON string of cart items
  message   String
  channel   String   @default("whatsapp")
  createdAt DateTime @default(now())
}

model Faq {
  id        String   @id @default(cuid())
  question  String
  answer    String
  category  String   @default("umum") // umum | produk | layanan | inquiry
  order     Int      @default(0)
  active    Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@index([active])
}

model IndustryServed {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String?
  icon        String?
  order       Int      @default(0)
  active      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  @@index([active])
}

model Testimonial {
  id        String   @id @default(cuid())
  name      String
  company   String?
  position  String?
  content   String
  rating    Int      @default(5)
  active    Boolean  @default(true)
  order     Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@index([active])
}
```

After writing the schema, run:
```bash
bun run db:push   # prisma db push
```

---

## 5. SEED DATA — `prisma/seed.ts`

> This is REAL data about CV. DUTA ENGINEERING. Use it verbatim — do not invent products/services.

The seed must create:

**Admin user:**
- email: `admin@dutaengineering.local`
- password: `admin12345` (bcrypt hashed)
- name: `Administrator`

**Product categories (4):**
1. Mechanical Seal — slug `mechanical-seal` — icon `CircleDot`
2. Industrial Pump — slug `industrial-pump` — icon `Gauge`
3. Spare Part Mesin — slug `spare-part-mesin` — icon `Wrench`
4. Welding Alloys — slug `welding-alloys` — icon `Flame`

**Products (15):** Each with name, slug, shortDescription, description, categoryId, featured flag, specs (JSON), brandEquivalent. Examples:
- Single Spring Mechanical Seal — featured
- Multi Spring Mechanical Seal — featured
- Cartridge Mechanical Seal — featured
- Wave Spring Mechanical Seal
- Metal Bellow Mechanical Seal
- Mechanical Seal Made in Japan — featured
- Centrifugal Pump
- Gear Pump
- Mono Pump (Progressive Cavity)
- Dosing Pump — featured
- Submersible Pump
- Impeller — featured
- Shaft
- Mechanical Seal Repair Service (juga produk)
- Welding Alloys Hardfacing

**Service categories (2):**
1. Repair & Overhaul — slug `repair-overhaul`
2. Manufacturing & Fabrication — slug `manufacturing-fabrication`

**Services (6):** with processSteps (JSON array):
- Repair & Overhaul Mechanical Seal — featured
- Repair & Overhaul Pump — featured
- Lapping Mechanical Seal
- Manufacturing Mechanical Seal (Custom)
- Manufacturing Spare Part Mesin (Custom)
- Maintenance & Service Mesin Industri

**CompanyProfile (singleton):**
- name: CV. DUTA ENGINEERING
- tagline: "General Supplier & Contractor"
- about: 3-paragraph Indonesian description about being supplier since 2003 for mechanical seal, pump, industrial machinery
- vision / mission (Indonesian)
- establishedYear: 2003
- workingHours: "Senin – Jumat, 08.00 – 17.00 WIB"

**HeroSection (singleton):**
- headline: "Mechanical Seal, Industrial Pump & Spare Part Mesin Industri"
- subheadline: "General Supplier & Contractor sejak 2003. Mechanical Seal Made in Japan, repair & overhaul, hingga custom manufacturing untuk kebutuhan industri Anda."
- primaryCtaText: "Lihat Produk"
- primaryCtaHref: "/products"
- secondaryCtaText: "Konsultasi via WhatsApp"
- secondaryCtaHref: "#"
- badgeText: "Sejak 2003"

**SiteSettings (singleton):** siteName, logoText, whatsappNumber, email, metaTitle, metaDescription, metaKeywords.

**FAQ (8 items)** — Indonesian, categories umum/produk/layanan/inquiry. Examples:
- "Apakah Mechanical Seal tersedia untuk semua merek pump?" 
- "Berapa lama waktu pengerjaan repair mechanical seal?"
- "Apakah menerima custom manufacturing spare part?"
- "Bagaimana cara melakukan inquiry/pemesanan?"
- "Apakah Mechanical Seal Made in Japan tersedia ready stock?"
- "Wilayah layanan mencakup mana saja?"
- "Apakah menerima pengiriman ke luar kota/pulau?"
- "Metode pembayaran yang tersedia?"

**IndustriesServed (6):** Manufaktur, Chemical & Petrochemical, Food & Beverage, Oil & Gas, Pulp & Paper, Power Plant — each with Lucide icon name + Indonesian description.

**Testimonials (4):** Indonesian — from chemical plant manager, F&B engineer, oil&gas procurement, manufacturing owner. Each with rating 5, company, position.

Run after writing:
```bash
bun run db:seed
bun run prisma/seed-faq-industries.ts
bun run prisma/seed-testimonials.ts
```

---

## 6. CORE LIBRARY CODE

### `src/lib/db.ts`
```typescript
import { PrismaClient } from '@prisma/client'
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }
export const db = globalForPrisma.prisma ?? new PrismaClient({ log: ['query'] })
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
```

### `src/lib/auth.ts`
```typescript
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "de_admin_session";
const SESSION_TTL_DAYS = 7;
const BCRYPT_ROUNDS = 10;

export async function hashPassword(plain: string) { return bcrypt.hash(plain, BCRYPT_ROUNDS); }
export async function verifyPassword(plain: string, hash: string) { return bcrypt.compare(plain, hash); }
export function generateToken() { return randomBytes(32).toString("hex"); }

export async function createSession(adminId: string) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86400000);
  await db.adminSession.create({ data: { token, adminId, expiresAt } });
  return token;
}

export async function destroySession(token: string) {
  try { await db.adminSession.deleteMany({ where: { token } }); } catch {}
}

export async function getAdminFromSession(token?: string | null) {
  if (!token) return null;
  const session = await db.adminSession.findUnique({ where: { token }, include: { admin: true } });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await db.adminSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return { id: session.admin.id, email: session.admin.email, name: session.admin.name, role: session.admin.role };
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return getAdminFromSession(token);
}

export function setSessionCookie(token: string) {
  const expires = new Date(Date.now() + SESSION_TTL_DAYS * 86400000);
  return [`${SESSION_COOKIE}=${token}`, "Path=/", `Expires=${expires.toUTCString()}`, "HttpOnly", "SameSite=Lax", process.env.NODE_ENV === "production" ? "Secure" : ""].filter(Boolean).join("; ");
}

export function clearSessionCookie() {
  return [`${SESSION_COOKIE}=`, "Path=/", "Expires=Thu, 01 Jan 1970 00:00:00 GMT", "HttpOnly", "SameSite=Lax", process.env.NODE_ENV === "production" ? "Secure" : ""].filter(Boolean).join("; ");
}
```

### `src/lib/security.ts`
```typescript
import type { MetadataRoute } from "next";

export const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), interest-cohort=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https: blob:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self' https://wa.me",
  ].join("; ") },
];

export function buildSecurityHeaders(): MetadataRoute.Headers {
  return securityHeaders.map((h) => ({ key: h.key, value: h.value }));
}
```

### `src/lib/whatsapp.ts`
```typescript
import type { CartItem } from "@/types";

export interface BuildInquiryInput {
  whatsappNumber: string;
  items: CartItem[];
  customerNote?: string;
  customerName?: string;
  customerCompany?: string;
}

export function buildWhatsAppInquiryUrl(input: BuildInquiryInput): string {
  const { whatsappNumber, items, customerNote, customerName, customerCompany } = input;
  const cleanNumber = (whatsappNumber || "").replace(/[^\d]/g, "");
  const lines: string[] = [];
  lines.push("Halo CV. Duta Engineering,");
  lines.push("");
  lines.push("Saya ingin melakukan inquiry untuk produk/jasa berikut:");
  items.forEach((item, idx) => {
    const num = idx + 1;
    const label = item.type === "service" ? "Jasa" : "Produk";
    lines.push("");
    lines.push(`${num}. [${label}] ${item.name}`);
    lines.push(`   Qty: ${item.qty}`);
    if (item.shortDescription) lines.push(`   Keterangan: ${item.shortDescription}`);
  });
  lines.push("");
  if (customerName || customerCompany) {
    const fromParts: string[] = [];
    if (customerName) fromParts.push(customerName);
    if (customerCompany) fromParts.push(customerCompany);
    lines.push(`Dari: ${fromParts.join(" — ")}`);
  }
  if (customerNote && customerNote.trim().length > 0) {
    lines.push("");
    lines.push("Catatan tambahan:");
    lines.push(customerNote.trim());
  }
  lines.push("");
  lines.push("Mohon informasi lebih lanjut terkait spesifikasi, harga, dan ketersediaan.");
  lines.push("");
  lines.push("Terima kasih.");
  const message = lines.join("\n");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppContactUrl(whatsappNumber: string, message: string): string {
  const cleanNumber = (whatsappNumber || "").replace(/[^\d]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
```

### `src/stores/cart.ts` (Zustand + persist)
```typescript
"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  totalQty: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (id: string, type: CartItem["type"]) => void;
  updateQty: (id: string, type: CartItem["type"], qty: number) => void;
  clear: () => void;
  count: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      totalQty: 0,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),
      addItem: (item, qty = 1) => set((state) => {
        const existing = state.items.find((i) => i.id === item.id && i.type === item.type);
        let items: CartItem[];
        if (existing) {
          items = state.items.map((i) => i.id === item.id && i.type === item.type ? { ...i, qty: Math.min(999, i.qty + qty) } : i);
        } else {
          items = [...state.items, { ...item, qty: Math.min(999, qty) }];
        }
        return { items, totalQty: items.reduce((a, b) => a + b.qty, 0) };
      }),
      removeItem: (id, type) => set((state) => {
        const items = state.items.filter((i) => !(i.id === id && i.type === type));
        return { items, totalQty: items.reduce((a, b) => a + b.qty, 0) };
      }),
      updateQty: (id, type, qty) => {
        if (qty < 1) { get().removeItem(id, type); return; }
        set((state) => {
          const items = state.items.map((i) => i.id === id && i.type === type ? { ...i, qty: Math.min(999, qty) } : i);
          return { items, totalQty: items.reduce((a, b) => a + b.qty, 0) };
        });
      },
      clear: () => set({ items: [], totalQty: 0 }),
      count: () => get().items.reduce((a, b) => a + b.qty, 0),
    }),
    { name: "duta-cart-v1", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ items: s.items, totalQty: s.totalQty }) }
  )
);
```

### `src/lib/validators.ts` (Zod)
Define Zod schemas for: `loginSchema`, `categorySchema`, `productSchema`, `serviceSchema`, `companyProfileSchema`, `heroSchema`, `siteSettingsSchema`, `inquirySchema`, `faqSchema`, `industrySchema`, `testimonialSchema`. Each mirrors the Prisma model fields with appropriate validation (string min lengths, email, optional fields, etc.).

### `src/lib/api-helpers.ts`
```typescript
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentAdmin } from "@/lib/auth";

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const err = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
export const unauthorized = () => err("Unauthorized", 401);
export const notFound = () => err("Not found", 404);

export function handleZodError(e: ZodError) {
  return err(e.errors[0]?.message || "Validation error", 422);
}

export function handleError(e: unknown) {
  console.error("[API ERROR]", e);
  return err("Internal server error", 500);
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

export function parseSpecs(json?: string | null): Record<string, string> {
  if (!json) return {};
  try { return JSON.parse(json); } catch { return {}; }
}

export function parseProcessSteps(json?: string | null): string[] {
  if (!json) return [];
  try { const v = JSON.parse(json); return Array.isArray(v) ? v : []; } catch { return []; }
}
```

---

## 7. ROOT LAYOUT — `src/app/layout.tsx`

```typescript
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "CV. DUTA ENGINEERING — Mechanical Seal, Pump & Industrial Machinery Supplier", template: "%s — CV. DUTA ENGINEERING" },
  description: "CV. DUTA ENGINEERING — General Supplier and Contractor. Supplier, perdagangan, pembuatan, repair, dan maintenance komponen serta mesin industri sejak 2003.",
  keywords: ["mechanical seal", "mechanical seal made in japan", "cartridge seal", "industrial pump", "repair pump", "overhaul pump", "impeller", "shaft", "spare part mesin industri", "welding alloys", "CV Duta Engineering"],
  authors: [{ name: "CV. DUTA ENGINEERING" }],
  metadataBase: new URL("https://dutaengineering.example"),
  robots: { index: true, follow: true },
  openGraph: { title: "CV. DUTA ENGINEERING", siteName: "CV. DUTA ENGINEERING", type: "website", locale: "id_ID" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
          <Toaster />
          <SonnerToaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

---

## 8. THEME — `src/app/globals.css`

Use Tailwind 4 with **OKLCH industrial dark-navy + amber** palette. Key tokens:

```css
@import "tailwindcss";
@import "tw-animate-css";
@custom-variant dark (&:is(.dark *));

:root {
  --radius: 0.5rem;
  --background: oklch(0.985 0.002 250);       /* near-white cool tint */
  --foreground: oklch(0.18 0.02 255);          /* deep navy charcoal */
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.18 0.02 255);
  --primary: oklch(0.26 0.04 256);             /* deep industrial navy */
  --primary-foreground: oklch(0.98 0.005 250);
  --accent: oklch(0.94 0.01 250);
  --accent-foreground: oklch(0.26 0.04 256);
  --muted: oklch(0.96 0.005 250);
  --muted-foreground: oklch(0.48 0.02 256);
  --destructive: oklch(0.58 0.22 25);
  --border: oklch(0.9 0.008 255);
  --accent-amber: oklch(0.72 0.17 65);         /* engineering amber highlight */
  /* ...sidebar + chart tokens... */
}

.dark {
  --background: oklch(0.16 0.025 256);         /* deep navy */
  --foreground: oklch(0.96 0.005 250);
  --card: oklch(0.21 0.03 256);
  --primary: oklch(0.96 0.005 250);
  --primary-foreground: oklch(0.18 0.02 255);
  --accent: oklch(0.3 0.04 256);
  --muted: oklch(0.25 0.03 256);
  --accent-amber: oklch(0.72 0.17 65);
  /* ... */
}
```

Add custom utility classes:
- `.bg-engineering-grid` — subtle grid background pattern
- `.industrial-card` — card with top amber accent stripe
- `.btn-industrial` — navy button with amber hover glow
- `.glass` / `.glass-strong` — glassmorphism backdrop-blur
- `.shimmer-sweep` — card entrance shimmer animation
- `.amber-glow-hover` — amber border glow on hover
- `.amber-pulse-border` — pulsing amber glow for stats
- Keyframes: `shimmer-sweep`, `amber-pulse-border`, `gradient-shift`, `particle-float`, `progress-dot`

**CRITICAL: No indigo/blue-purple. Amber is the only accent color.**

---

## 9. NEXT CONFIG — `next.config.ts`

```typescript
import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders.map((h) => ({ key: h.key, value: h.value })) }];
  },
};

export default nextConfig;
```

---

## 10. ENVIRONMENT — `.env`

```env
DATABASE_URL="file:./db/custom.db"
NEXT_PUBLIC_SITE_URL="https://your-domain.com"
NEXT_PUBLIC_WHATSAPP_NUMBER="6281234567890"
NEXT_PUBLIC_CONTACT_EMAIL="info@dutaengineering.example"
# For production, generate a new admin password hash via the seed or an admin script
```

---

## 11. FEATURE SPECIFICATION (build all of these)

### Public Site Features

**Homepage (`/`) — 13 sections:**
1. **Hero** — particles background, char-by-char headline reveal (Framer Motion), gradient animation on headline, parallax scroll on hero image, glassmorphism floating spec card, "Sejak 2003" badge with pulsing dot, primary CTA "Lihat Produk" + secondary "Konsultasi via WhatsApp"
2. **Trust bar** — 4 trust badges (Made in Japan, Sejak 2003, Custom Manufacturing, Repair & Overhaul)
3. **Capabilities** — 4-6 cards with Lucide icons (Supplier, Repair, Manufacturing, Maintenance)
4. **Featured products** — grid of featured products with amber-glow hover + image zoom + shimmer sweep
5. **Featured services** — grid of featured services
6. **Process timeline** — numbered steps with horizontal connecting lines (desktop) / vertical (mobile) + animated progress dots
7. **Testimonials** — carousel with auto-rotate (5s), prev/next buttons, dot indicators, star ratings, Quote icon, amber accent
8. **Industries served** — 6 industry cards with Lucide icons
9. **Category showcase** — product categories with image + count
10. **Company profile preview** — about snippet + stats (animated count-up: years, products, clients, industries)
11. **FAQ accordion** — 8 items, expandable
12. **CTA band** — "Butuh mechanical seal custom?" + WhatsApp button with amber glow
13. **Footer** — sticky to bottom, CTA band above columns, diagonal amber accent stripe, animated underline links, contact info in amber-circle badges, bottom bar with copyright + Admin link

**Products page (`/products`):**
- Server Component fetches products + categories from Prisma
- Client filters: category dropdown, search input, sort (nama/terbaru), featured toggle
- Grid of product cards with: image, name, short description, "Tambah ke Inquiry" button, compare button (icon), link to detail
- Empty state component when no results
- Skeleton grid during loading
- Breadcrumbs

**Product detail (`/products/[slug]`):**
- Server Component fetches product by slug (404 if not found/not active)
- JSON-LD: `Product` schema + `BreadcrumbList` schema
- Animated entrance (image scale+fade, info panel stagger)
- Image, name, short + full description, specs table (key-value from JSON), brand equivalent badge
- Sticky sidebar (desktop): "Tambah ke Inquiry", "Bandingkan" (compare), "Chat via WhatsApp"
- Related products (same category) — horizontal scroll on mobile
- **Recently viewed** section (Zustand localStorage, max 10) — recorded via invisible `<RecordProductView>` component
- Breadcrumbs

**Services page (`/services`) + detail (`/services/[slug]`):** same pattern as products, with `processSteps` displayed as timeline.

**About (`/about`):** company profile (about, vision, mission, established year), stats, hero image, trust badges, CTA.

**Contact (`/contact`):** contact form (name, company, email/phone, message) → on submit, builds WhatsApp URL via `buildWhatsAppContactUrl` and opens wa.me; contact info cards (address, phone, WhatsApp, email, working hours) with amber-circle icon badges; map embed if `mapEmbedUrl` set.

### Cart & Checkout
- Zustand cart with localStorage persistence (`duta-cart-v1`)
- Cart drawer (slide-over, glassmorphism): item list with qty +/- , remove, total qty, customer note + name + company inputs
- "Kirim Inquiry via WhatsApp" button → `buildWhatsAppInquiryUrl()` → opens wa.me with formatted B2B message → also POST to `/api/public/inquiry` to log in `InquiryLog`
- Cart badge in header showing totalQty

### Product Comparison
- Zustand compare store (max 3, localStorage `duta-compare-v1`)
- Compare button on each product card + detail page
- Floating compare bar at bottom when ≥1 item selected
- "Bandingkan Sekarang" opens Sheet with side-by-side table: image, name, specs, brand equivalent, actions

### SEO
- `src/app/robots.ts` — dynamic `robots.txt`: allow all, disallow `/admin`, `/api`, reference sitemap
- `src/app/sitemap.ts` — dynamic `sitemap.xml`: all static pages + all active products + all active services with `lastModified`
- `src/app/manifest.ts` — PWA manifest with name, short_name, theme_color (navy), icons
- JSON-LD on homepage: `Organization` + `WebSite` schema
- JSON-LD on product/service detail: `Product`/`Service` + `BreadcrumbList`
- `<meta>` tags via Next.js metadata API

### Search
- `/api/public/search` — fuzzy search across products + services (name, shortDescription, description)
- Navbar search (cmdk dropdown) showing top 5 results with links

### Admin CMS (`/admin`)
- **Login** (`/admin/login`) — email + password form → POST `/api/auth/login` → sets httpOnly cookie → redirect to `/admin`
- **Protected layout** — server component checks `getCurrentAdmin()`, redirects to login if not authed
- **Admin shell** — sidebar (Dashboard, Produk, Layanan, Kategori, FAQ, Industri, Testimoni, Inquiry, Hero, Profil Perusahaan, Pengaturan) + topbar with admin name + logout
- **Dashboard** (`/admin`) — stat cards (total products, services, inquiries, FAQs), inquiry bar chart (CSS, 6 months, trend indicator), popular products list (top 5 most inquired)
- **Products CRUD** — list table (name, category, featured, active, actions), new/edit form (name, slug auto-gen, shortDescription, description, image URL, category select, featured toggle, active toggle, order, specs as repeatable key-value, brandEquivalent)
- **Services CRUD** — same pattern with processSteps (repeatable step list)
- **Categories CRUD** — name, slug, type (product/service), icon (Lucide name), description, order, active
- **FAQ CRUD** — question, answer, category select, order, active
- **Industries CRUD** — name, slug, icon, description, order, active
- **Testimonials CRUD** — name, company, position, content, rating (1-5 star picker), active, order
- **Inquiries** — list table (date, channel, items count, message preview), detail dialog, delete, **Export CSV** button (UTF-8 BOM for Excel)
- **Hero** — singleton form (headline, subheadline, CTA texts/hrefs, badgeText)
- **Company Profile** — singleton form (name, tagline, about, vision, mission, establishedYear, address, phone, whatsapp, email, workingHours, mapEmbedUrl)
- **Settings** — singleton form (siteName, logoText, whatsappNumber, email, address, metaTitle, metaDescription, metaKeywords, ogImage)

### API Routes (all under `/api`)
**Public:** GET products, GET products/[slug], GET services, GET services/[slug], GET categories, GET hero, GET company-profile, GET site-settings, GET faqs, GET industries, GET testimonials, GET search, POST inquiry
**Auth:** POST login, POST logout, GET me
**Admin (require session):** full CRUD for products, services, categories, faqs, industries, testimonials, inquiries (+ export CSV), hero, company-profile, site-settings; GET stats, GET stats/chart-data

All admin routes use `requireAdmin()` helper. All inputs validated with Zod. Errors return `{ error: string }` with appropriate status. No stack traces leaked to client.

### Styling & Animations (MANDATORY details)
- **ScrollReveal** component (`src/components/public/scroll-reveal.tsx`): Intersection Observer + Framer Motion, 5 animation types (fade-up, fade-in, scale-in, slide-left, slide-right), stagger support, `prefers-reduced-motion` respect
- **Hero**: floating particle dots, char-by-char headline reveal, gradient color shift, parallax via `useScroll`/`useTransform`
- **Product/Service cards**: amber glow border on hover, image zoom + slight rotation (whileHover), shimmer sweep on first render
- **Animated stats**: pulsing amber border glow, staggered count-up (2s duration)
- **Process timeline**: horizontal connectors (desktop) with animated progress dots
- **Glassmorphism**: navbar when scrolled, hero floating cards, cart drawer
- **Sticky footer**: root wrapper `min-h-screen flex flex-col`, footer `mt-auto`
- **Dark mode**: next-themes, light default + system + dark
- **Loading states**: skeleton grids with shimmer
- **Empty states**: custom EmptyState component with icon + message
- **Toasts**: sonner for action feedback

---

## 12. DEPLOYMENT

### Option A — Vercel (RECOMMENDED, easiest)

> Note: Vercel serverless doesn't support SQLite file persistence across instances. For Vercel, switch the Prisma datasource to **PostgreSQL** (Neon, Supabase, or Vercel Postgres). Change `provider = "postgresql"` in schema.prisma and set `DATABASE_URL` to your Postgres connection string. Everything else stays identical.

1. Push project to GitHub
2. Import repo at vercel.com → New Project
3. Framework preset: **Next.js**
4. Build command: `next build` (leave default — do NOT use the standalone build command from package.json on Vercel)
5. Environment variables:
   - `DATABASE_URL` = your Neon/Supabase Postgres URL
   - `NEXT_PUBLIC_SITE_URL` = `https://your-domain.com`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` = `62XXXXXXXXXXX`
   - `NEXT_PUBLIC_CONTACT_EMAIL` = your real email
6. Add build script to run Prisma: in `package.json` add `"postinstall": "prisma generate"` and a `vercel-build` script: `"vercel-build": "prisma migrate deploy && next build"`
7. Deploy. Run `bun run db:seed` once after first deploy (via Vercel CLI or a temporary script route) to populate initial data + create admin user.
8. Set custom domain in Project Settings → Domains.

### Option B — Docker (self-host / VPS) — uses SQLite, fully self-contained

**`Dockerfile`:**
```dockerfile
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# Install deps
FROM base AS deps
COPY package.json bun.lock* ./
RUN npm install --legacy-peer-deps

# Build
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Runner
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
```

**`docker-compose.yml`:**
```yaml
version: "3.9"
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=file:/app/data/custom.db
      - NEXT_PUBLIC_SITE_URL=https://your-domain.com
      - NEXT_PUBLIC_WHATSAPP_NUMBER=6281234567890
      - NEXT_PUBLIC_CONTACT_EMAIL=info@yourdomain.com
    volumes:
      - ./data:/app/data
    restart: unless-stopped
```

Deploy:
```bash
docker compose up -d --build
# Run seed once:
docker compose exec web npx prisma db push
docker compose exec web node prisma/seed.ts
```
Put behind **Caddy** or **nginx** with auto-HTTPS for your domain.

### Option C — VPS (bare metal with PM2 + Caddy)

```bash
# On server (Ubuntu/Debian)
curl -fsSL https://bun.sh/install | bash
git clone <your-repo> /var/www/duta
cd /var/www/duta
bun install
cp .env.example .env  # edit values
bun run db:push
bun run db:seed
bun run build
pm2 start "node .next/standalone/server.js" --name duta
pm2 save && pm2 startup
```

**Caddyfile** (auto HTTPS):
```
your-domain.com {
    reverse_proxy localhost:3000
    encode gzip
}
```

### Post-deploy checklist
- [ ] `https://your-domain.com` loads homepage with all 13 sections
- [ ] `/products` filters work, cart add/remove works
- [ ] WhatsApp checkout opens wa.me with formatted inquiry message
- [ ] `/admin/login` → login with `admin@dutaengineering.local` / `admin12345` → redirect to dashboard
- [ ] Admin CRUD works (create a test product, verify on public site, delete it)
- [ ] `/sitemap.xml` and `/robots.txt` return valid XML/text
- [ ] Dark mode toggle works
- [ ] Mobile (375px) responsive — no horizontal scroll, footer sticky
- [ ] **Change admin password** after first login (via a script or add a password-change admin page)
- [ ] Security headers present (check via `curl -I https://your-domain.com` — should see CSP, HSTS, X-Frame-Options)

---

## 13. BUILD ORDER (execute in this sequence)

1. `bun init` Next.js 16 + TypeScript project; install all deps (section 1)
2. Configure `tailwind.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `components.json` (shadcn New York)
3. Add shadcn/ui components: `button card input textarea label select dialog sheet drawer dropdown-menu accordion badge separator tabs table form toast sonner command popover scroll-area avatar tooltip alert-dialog checkbox radio-group switch progress breadcrumb navigation-menu skeleton`
4. Write `prisma/schema.prisma` (section 4) → `bun run db:push`
5. Write `src/config/site.ts`, `src/lib/*`, `src/stores/*`, `src/types/index.ts` (sections 3, 6)
6. Write `prisma/seed.ts` + `seed-faq-industries.ts` + `seed-testimonials.ts` → run all seeds
7. Write `src/app/globals.css` (section 8) + `src/app/layout.tsx` (section 7)
8. Write `next.config.ts` (section 9) + `.env` (section 10)
9. Write API routes (public → auth → admin) — section 11
10. Write layout components (header, footer, cart-drawer, compare-bar, theme-toggle, navbar-search, back-to-top, cookie-consent)
11. Write public components (hero, cards, filters, sections, scroll-reveal, etc.)
12. Write public pages (`/`, `/products`, `/products/[slug]`, `/services`, `/services/[slug]`, `/about`, `/contact`)
13. Write admin components (forms, shell, chart, popular-products)
14. Write admin pages (login + protected CRUD)
15. Write `robots.ts`, `sitemap.ts`, `manifest.ts`
16. Generate AI images for `/public/images/` (hero, product-mechanical-seal, product-pump, product-impeller, about-workshop, cta-bg) — industrial photography style
17. `bun run lint` — must be 0 errors
18. `bun run build` — must succeed
19. Deploy (section 12)

---

## 14. ADMIN CREDENTIALS (after seed)

- **URL:** `https://your-domain.com/admin/login`
- **Email:** `admin@dutaengineering.local`
- **Password:** `admin12345`

> ⚠️ Change this password immediately after first deploy. Either write a one-off script to re-hash a new password and update the `AdminUser` row, or add a "Change Password" page in admin settings.

---

## 15. SUCCESS CRITERIA

The project is DONE when:
1. `bun run lint` → 0 errors
2. `bun run build` → succeeds
3. Homepage loads with all 13 sections, animations play, dark mode works
4. Products page filters + search + cart add/remove work
5. Product detail shows specs, related products, recently viewed, JSON-LD
6. Cart drawer → WhatsApp checkout opens wa.me with formatted message
7. Admin login → dashboard → full CRUD for all content types
8. `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` return valid content
9. Mobile 375px fully responsive, footer sticky
10. Deployed to production (Vercel/Docker/VPS) accessible via HTTPS

---

**END OF PROMPT.** Build everything above. Do not skip sections. Do not abbreviate. When in doubt, prefer more detail over less. All copy in Bahasa Indonesia. Amber accent only — never indigo/blue-purple.
