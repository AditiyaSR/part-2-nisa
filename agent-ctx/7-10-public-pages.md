# Task 7-10 — full-stack-developer (public pages)

## Task
Build all public-facing pages for CV. DUTA ENGINEERING B2B site
(Next.js 16 App Router + TypeScript + Tailwind CSS 4 + shadcn/ui + Lucide React):
- (public) layout wrapper
- homepage (`/`)
- products catalog (`/products`)
- services catalog (`/services`)
- about page (`/about`)
- contact page (`/contact`)
- 3 client components: `product-filters`, `service-filters`, `contact-form`

## Previous agent context
- Task 1-3 (main): prisma schema + seed (15 produk, 6 service, 6 kategori, singletons), src/lib/{auth,validators,api-helpers,whatsapp,security,db}.ts, src/types/index.ts, src/config/site.ts, src/stores/cart.ts, generated industrial images (/public/images/*).
- Task 5-6 (full-stack-developer API routes): 22 API routes (9 public + 3 auth + 10 admin), all `{ok, data, error}` shape, cookie-based admin auth.
- Task 4-layout (full-stack-developer layout): 11 shared layout + public section components — site-header, site-footer, cart-drawer, theme-toggle, hero-section, product-card, service-card, section-heading, cta-band, empty-state, trust-bar.
- Read `worklog.md` for full history.

## Theme contract honored
- globals.css industrial dark navy + amber accent: `.bg-engineering-grid`, `.bg-dot-pattern`, `.text-amber-accent`, `.section-eyebrow`, `.industrial-card`, `.btn-industrial`, `.btn-outline-industrial`, `.divider-amber`, `.scrollbar-thin`, `.text-shadow-industrial`. Used throughout.
- `--accent-amber` referenced via `bg-[var(--accent-amber)]` / `text-[var(--accent-amber)]` / inline `text-[oklch(0.18_0.02_255)]` for amber-on-dark-foreground legibility.
- NO blue/indigo. NO emoji. Lucide icons only.

## Files created (9 total)

### Route group + layout
- `src/app/(public)/layout.tsx` — server component; `min-h-screen flex flex-col bg-background` wrapper; `<SiteHeader />` at top; `<main className="flex-1">{children}</main>`; `<SiteFooter />` (mt-auto handled internally by footer); `<CartDrawer />` mounted once for cross-page cart access.

### Pages
- `src/app/(public)/page.tsx` — homepage server component. 9 sections in order:
  1. `<HeroSection />` (data: db.heroSection.findUnique where id="singleton")
  2. `<TrustBar />`
  3. Company profile section — eyebrow "TENTANG KAMI", H2 "Mitra Engineering Industri Sejak 2003", 2-col: left (big "2003" stat + vision/mission cards with Eye/Target Lucide icons), right framed `/images/about-workshop.png`.
  4. Capabilities — eyebrow "BIDANG USAHA", 6-card grid (Mechanical Seal/CircleDot, Industrial Pump/Fan, Repair & Overhaul/Wrench, Pembuatan Spare Part/Cog, Welding Alloys/Flame, Lapping/Sparkles).
  5. Featured products — eyebrow "PRODUK UNGGULAN", grid of `<ProductCard />` (featured=true, take=6), "Lihat Semua Produk" → /products.
  6. Featured services — eyebrow "LAYANAN", grid of `<ServiceCard />` (featured=true, take=3), "Lihat Semua Layanan" → /services.
  7. Process / how we work — eyebrow "ALUR KERJA", 4-step horizontal timeline (Inquiry/MessageSquareText, Penawaran/FileText, Pengerjaan/Cog, QC & Delivery/Truck) with numbered circles + arrow connectors.
  8. Categories showcase — eyebrow "KATEGORI", grid of product categories as clickable cards linking to `/products?category=${slug}`.
  9. `<CtaBand />`.

- `src/app/(public)/products/page.tsx` — server component. Reads async `searchParams` (Next.js 16): `category`, `search`, `featured`. Builds `Prisma.ProductWhereInput` with active=true + optional category(slug)/featured/OR(name|shortDescription|description contains). Page header (eyebrow "KATALOG", H1 "Produk", description). Filter bar wrapped in `<React.Suspense>` (because `<ProductFilters />` uses `useSearchParams`). Result count text "Menampilkan X produk · filter...". Responsive grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5` of `<ProductCard />`. `<EmptyState icon={PackageOpen}>` when empty.

- `src/app/(public)/services/page.tsx` — server component. Same pattern as products but for services; uses `<ServiceFilters />` and `<ServiceCard />`. Page header "Layanan" with description "Repair, overhaul, lapping, dan pembuatan mechanical seal custom."

- `src/app/(public)/about/page.tsx` — server component. Fetches companyProfile. Sections: dark-navy hero (eyebrow "TENTANG KAMI", H1 "CV. DUTA ENGINEERING", tagline) → company story (about text split by `\n\n` into paragraphs + framed `/images/about-workshop.png`) → big stat "{establishedYear}" + "Tahun pengalaman di industri" → Vision & Mission 2 cards (Eye/Target Lucide icons; mission split by `\n` into bullet list) → Capabilities grid (same 6 cards as homepage) → `<CtaBand />`. Strictly uses ONLY data in companyProfile (no invented certifications/ISO/awards/clients/employee count/revenue).

- `src/app/(public)/contact/page.tsx` — server component. Fetches companyProfile + siteSettings. Page header (eyebrow "KONTAK", H1 "Kontak"). Full-width WhatsApp big CTA band (bg-primary, "Chat via WhatsApp" button → wa.me). 2-col grid: left = contact info cards (Address/MapPin, Working hours/Clock, WhatsApp/MessageCircle, Email/Mail, Phone/Phone — Phone card only rendered if non-empty), right = inquiry form card containing `<ContactForm />`. Map iframe rendered only if `companyProfile.mapEmbedUrl` is non-empty (never invented). Working hours + address from data (may show "Indonesia" placeholder as-is).

### Client components
- `src/components/public/product-filters.tsx` — "use client"; reads `useSearchParams` to derive current `category`/`search`/`featured`; controlled search input (submits on Enter via `router.push`), clear (X) button, category pills (links preserving other params via `buildUrl` callback, horizontal-scroll on mobile, active state = `bg-foreground text-background`), Featured pill (toggle link, amber border + amber text when active). Wrapped in `<React.Suspense>` at page level for prerender safety.

- `src/components/public/service-filters.tsx` — "use client"; mirrors ProductFilters but scoped to `/services`.

- `src/components/public/contact-form.tsx` — "use client"; fields: name (required), company (optional), email (optional), phone (optional), message (required). On submit: validates at least one field non-empty, builds WhatsApp deep link via `buildWhatsAppContactUrl(whatsappNumber, message)` with contact info prepended (Nama/Perusahaan/Email/Telepon + Pesan block), opens in new tab via `window.open(url, "_blank", "noopener,noreferrer")`, shows sonner success toast "Pesan dikirim via WhatsApp", clears form. Uses shadcn Label + Input + Textarea + Button. All inputs have `autoComplete` attributes for browser autofill.

## Routing conflict resolution
- Old `src/app/page.tsx` (placeholder Z.ai logo) deleted via `rm -f`.
- All public pages live under `src/app/(public)/` route group; URL paths are `/`, `/products`, `/services`, `/about`, `/contact` (route group doesn't affect URL).
- The (public) layout is nested inside the root `src/app/layout.tsx` (which retains ThemeProvider + fonts + Toaster + SonnerToaster).

## Kontrak yang dipatuhi
- Server components fetch data directly via `import { db } from "@/lib/db"` — NO fetch to own API (avoid SSR waterfalls).
- All client components start with `"use client";`.
- `parseSpecs` and `parseProcessSteps` from `@/lib/api-helpers` used to parse JSON fields before passing to cards.
- `buildWhatsAppContactUrl` from `@/lib/whatsapp` used in contact-form (no manual URL construction).
- DB rows mapped to typed public models (`Product`, `Service`, `Category`, `CompanyProfile`, `HeroSection`, `SiteSettings`) via local `mapProduct`/`mapService`/`mapCategory` helpers — type-safe, no `any`.
- Next.js 16 async `searchParams` handled with `Promise<{...}>` + `await searchParams`.
- `<React.Suspense>` wraps filter components using `useSearchParams` (Next.js prerender safety).
- H1 reserved for page-level titles (catalog pages, about hero, contact hero). Section headings inside body use `<SectionHeading />` which renders H2. No nested heading tags.
- Lucide icons only — no emoji. Amber accent (`var(--accent-amber)`) for engineering highlights, no blue/indigo.
- `aria-label`/`aria-pressed`/`aria-current`/`aria-live` throughout filter pills, search input, result count.

## Lint results
- `bun run lint` → PASS (0 errors, 0 warnings).
- `bunx tsc --noEmit` → 0 errors in any of the 9 new files (pre-existing errors only in `examples/`, `skills/`, `src/lib/security.ts` — out of scope).

## Smoke test (curl)
- GET / → 200 (2.6s, includes HeroSection + TrustBar + 9 sections)
- GET /products → 200
- GET /products?category=mechanical-seal → 200 (Prisma filters by category slug)
- GET /products?search=seal → 200 (Prisma OR LIKE on name/shortDescription/description)
- GET /products?featured=true → 200 (Prisma filters featured=true)
- GET /products?search=nonexistent-xyz → 200 (renders EmptyState)
- GET /services → 200
- GET /services?category=repair-maintenance → 200
- GET /about → 200
- GET /contact → 200
- No errors/warnings in dev.log after smoke test.

## Stage Summary
- 9 production-ready public files (1 layout + 5 server pages + 3 client components) complete the public-facing layer of the B2B site.
- All pages render server-side with direct Prisma access (no API waterfalls), parse JSON fields (specs/processSteps) before passing to client cards.
- Catalog filter UX is fully URL-driven: changing category/search/featured navigates via `router.push`, server re-fetches with new params, result count + active state derived from URL.
- Contact form opens WhatsApp deep link with structured message (contact info prepended); no server persistence (WhatsApp is the primary B2B inquiry channel).
- Sticky footer behavior verified: outer `min-h-screen flex flex-col` + `mt-auto` on footer.
- Industrial dark navy + amber accent theme honored consistently (no blue/indigo, no emoji, Lucide icons only).
- Responsive at 375px (mobile hamburger, stacked grids, horizontal-scroll filter pills), 768px (2-col layouts appear), 1280px+ (3-4 col grids, centered max-w-7xl).
- Next: admin panel pages (`/admin/*`) can consume the existing `/api/admin/*` routes — schema, API, layout, and public layer all complete.
