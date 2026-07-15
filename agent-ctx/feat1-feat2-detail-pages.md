# Task feat1-feat2 — full-stack-developer (detail pages)

## Task
Build product & service detail pages with breadcrumbs, related items, and
process timeline for the CV. DUTA ENGINEERING B2B website
(Next.js 16 App Router + TypeScript + Tailwind CSS 4 + shadcn/ui + Lucide React).

## Previous agent context
- Read `worklog.md` for full history:
  - Task 1-3 (main): prisma schema + seed (15 produk, 6 service, 6 kategori, singletons), src/lib/{auth,validators,api-helpers,whatsapp,security,db}.ts, src/types/index.ts, src/config/site.ts, src/stores/cart.ts.
  - Task 5-6: 22 API routes (9 public + 3 auth + 10 admin).
  - Task 4-layout: 11 shared layout + public section components — site-header, site-footer, cart-drawer, theme-toggle, hero-section, product-card, service-card, section-heading, cta-band, empty-state, trust-bar.
  - Task 7-10: public pages — `/`, `/products`, `/services`, `/about`, `/contact` + 3 client components.
  - Task 11-12: admin CMS — full CRUD for products, services, categories, singletons.
  - Task 13: end-to-end verification, cron job.

## Theme contract honored
- globals.css industrial dark navy + amber accent classes used: `.text-amber-accent`, `.section-eyebrow`, `.industrial-card`, `.btn-industrial`, `.btn-outline-industrial`, `.divider-amber`.
- `--accent-amber` referenced via `bg-[var(--accent-amber)]`, `text-amber-accent`, `border-[var(--accent-amber)]/40`, etc.
- NO blue/indigo. NO emoji. Lucide icons only.

## Files created (6 new) / modified (2)

### New: Reusable components
1. `src/components/public/breadcrumbs.tsx` (server component) — Reusable breadcrumb nav.
   - Props: `items: { label: string; href?: string; icon?: LucideIcon }[]`.
   - Renders `<nav aria-label="breadcrumb">` + `<ol>` with `ChevronRight` separators.
   - Items with `href` (non-last) → `<Link>` text-muted-foreground hover:text-foreground.
   - Last item (current page) → plain text text-foreground, `aria-current="page"`.
   - First item defaults to House icon (overridable via `icon` prop).
   - BreadcrumbList schema.org microdata embedded (itemScope/itemType/itemProp).
   - Compact, no background — designed to sit at the top of detail pages.

2. `src/components/public/add-to-inquiry-button.tsx` ("use client") — Reusable client wrapper around the cart-store interaction.
   - Props: `item: InquiryItem` (id, type, name, slug, image, shortDescription), `label?`, plus standard Button props (variant, size, className).
   - On click: `addItem(item)` + `openCart()` + sonner `toast.success("Ditambahkan ke inquiry", { description: item.name })`.
   - Lets server components (detail pages) drop in an inquiry action without becoming client components.
   - Uses `React.ComponentProps<typeof Button>` for type-safe passthrough.

### New: Detail pages
3. `src/app/(public)/products/[slug]/page.tsx` (server component)
   - `params: Promise<{ slug: string }>` — Next.js 16 async params.
   - `export const dynamic = "force-dynamic"`.
   - `generateMetadata({ params })` — returns `{ title: product.name, description: product.shortDescription, openGraph, twitter }` (root layout applies `%s — CV. DUTA ENGINEERING` template).
   - Fetches product by slug (active only) via `db.product.findUnique({ where: { slug }, include: { category: true } })`. If missing or inactive → `notFound()`.
   - Fetches related products: same category, active, exclude current, take 4. Falls back to featured products (top-up to 4) if category is null.
   - Fetches `siteSettings` for the WhatsApp number (falls back to `siteConfig.whatsappNumber`).
   - `parseSpecs` parses the specs JSON field before rendering.
   - Local `mapProduct` helper coerces `category.type` to the union type and parses JSON (same pattern as homepage).
   - Layout: breadcrumbs (Home / Produk / [Name]) → 2-col grid (image gallery LEFT, info RIGHT) → full description section → "Kembali ke katalog" CTA → related products section.
   - LEFT: large `aspect-square sm:aspect-[4/3] lg:aspect-square` image with next/image fill object-cover priority. Fallback dark gradient with `ProductCategoryGlyph` (size-20 amber) + product initial. Featured badge. Thumbnail row (single thumbnail of main image, amber ring).
   - RIGHT: category badge + featured badge → H1 `text-3xl md:text-4xl font-bold` → short description `text-lg text-muted-foreground` → specs table (bordered card, dl/dt/dd, divide-y) → brand equivalent hint (amber-tinted card with CheckCircle2) → action row (`AddToInquiryButton` size="lg" + WhatsApp link outline) → trust indicators (Made in Japan only on mechanical-seal, Repair & Maintenance, Custom Manufacturing) → ShieldCheck permalink hint.
   - WhatsApp URL built via `buildWhatsAppContactUrl(whatsappNumber, "Halo CV. Duta Engineering, saya tertarik dengan produk: ${name}. Mohon informasi lebih lanjut.")`.

4. `src/app/(public)/services/[slug]/page.tsx` (server component)
   - Same pattern as product detail, but for services.
   - `generateMetadata` returns service name + shortDescription.
   - Fetches service by slug (active) with category. Related: same category, take 3, fallback to featured.
   - `parseProcessSteps` parses the processSteps JSON field.
   - Layout: breadcrumbs (Home / Layanan / [Name]) → 2-col grid (image LEFT, info RIGHT) → full description section → process-steps timeline → "Kembali ke layanan" CTA → related services section (3 cards).
   - RIGHT: badges → H1 → short description → process step preview chip ("Proses pengerjaan X langkah") → action row → trust line.
   - **Process timeline** (`Proses Pengerjaan`): vertical `<ol>` with absolute left vertical line (gradient amber→transparent), each step is a numbered amber-bordered circle (`size-11`, `border-2 border-[var(--accent-amber)]`, two-digit tabular number) + bordered card with "Langkah N" eyebrow, bold title, muted description.

### New: Custom 404 pages
5. `src/app/(public)/products/[slug]/not-found.tsx` (server component)
   - Triggered automatically when `notFound()` is called in page (slug missing or product inactive).
   - Renders `<EmptyState icon={PackageOpen} title="Produk tidak ditemukan" description="Produk yang Anda cari mungkin telah dinonaktifkan atau tidak tersedia. Silakan kembali ke katalog produk." actionLabel="Kembali ke Produk" actionHref="/products" />` + secondary "Ke Beranda" link.

6. `src/app/(public)/services/[slug]/not-found.tsx` (server component)
   - Same pattern with `icon={Wrench}` + "Layanan tidak ditemukan" + "Kembali ke Layanan" + "Ke Beranda".

### Modified: Make cards clickable
7. `src/components/public/product-card.tsx`
   - Added `group` class to `<article>`.
   - Wrapped image area + name in a single `<Link href={\`/products/${product.slug}\`}>` with `aria-label`.
   - Added "Lihat detail" hover overlay on the image: `bg-primary/25 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100`, with `ArrowUpRight` icon (amber accent) inside a small chip.
   - h3 name adds `transition-colors group-hover:text-amber-accent`.
   - Body (shortDescription / specs / brand hint) and footer (Add to Inquiry button) remain OUTSIDE the link — button stays independent (no nested interactive elements).
   - Image still gets `group-hover:scale-105` zoom.

8. `src/components/public/service-card.tsx`
   - Same treatment: `group` class, image+name wrapped in `<Link href={\`/services/${service.slug}\`}>`, "Lihat detail" hover overlay with `ArrowUpRight`, name `group-hover:text-amber-accent`.
   - Body (shortDescription / process step count hint) + footer button remain outside the link.

## Kontrak yang dipatuhi
- Server components fetch data directly via `import { db } from "@/lib/db"` — NO fetch to own API.
- `parseSpecs` / `parseProcessSteps` from `@/lib/api-helpers` used for JSON field parsing.
- `buildWhatsAppContactUrl` from `@/lib/whatsapp` used for the per-product/per-service WhatsApp deep link.
- DB rows mapped to typed public models (`Product`, `Service`, `Category`) via local `mapProduct`/`mapService` helpers (same pattern as `src/app/(public)/page.tsx`).
- Next.js 16 async `params` handled with `Promise<{ slug: string }>` + `await params`.
- `notFound()` imported from `next/navigation`.
- `generateMetadata` returns `{ title: string, description: string, openGraph, twitter }` — root layout already has `%s — CV. DUTA ENGINEERING` title template, so we return just the product/service name as title.
- `export const dynamic = "force-dynamic"` on both detail pages prevents static caching (admin edits appear immediately).
- All client components start with `"use client";`.
- Lucide icons only — no emoji. Amber accent (`var(--accent-amber)`, `text-amber-accent`) for engineering highlights, no blue/indigo.
- BreadcrumbList schema.org microdata (itemScope/itemType/itemProp) for SEO.
- Responsive at 375px (stacked 1-col grid, full-width image), 768px (still 1-col but wider), 1024px+ (2-col layout), 1440px (centered max-w-7xl container).
- H1 reserved for the product/service name on detail pages; section headings use `<SectionHeading />` which renders H2.

## Lint / type-check / smoke-test results
- `bun run lint` → PASS (0 errors, 0 warnings).
- Lint initially flagged 6 `react-hooks/static-components` errors because I assigned `const CategoryGlyph = categoryIcon(slug)` inside render (returns a LucideIcon component → violates the "no components created during render" rule). Fixed by declaring stable `ProductCategoryGlyph` / `ServiceCategoryGlyph` sub-components at module scope (same pattern as the existing card components) — they take `slug` as a prop and render the right icon via switch. Removed the now-unused `LucideIcon` type import.
- Smoke tests (curl):
  - GET /products/mechanical-seal-made-in-japan → 200 (213 KB, H1 "Mechanical Seal Made in Japan", specs table, brand equivalent hint, related 4 mechanical-seal products, all UI elements present).
  - GET /products/nonexistent-xyz-slug → 404 (custom not-found page with EmptyState + "Kembali ke Produk" + "Ke Beranda").
  - GET /services/repair-mechanical-seal → 200 (201 KB, H1 "Repair Mechanical Seal", process timeline with numbered circles, 3 related services).
  - GET /services/nonexistent-xyz-slug → 404 (custom not-found with "Layanan tidak ditemukan").
  - GET / → 200 (homepage still works with updated ProductCard/ServiceCard — "Lihat detail" overlay markup present, `group` class applied, links to `/products/[slug]` correct).
  - GET /products → 200 (catalog still works).
  - GET /services → 200 (catalog still works).
- No errors/warnings in `dev.log` after smoke tests.

## Stage Summary
- 6 new files + 2 modified files complete the detail-page layer of the B2B site.
- Product & service catalog cards now link to dedicated detail pages with rich layouts (image gallery, specs table, brand equivalent hint, trust indicators, related items).
- Service detail pages add a premium vertical process-timeline ("Proses Pengerjaan") with numbered amber-bordered circles connected by a gradient line.
- Breadcrumbs are reusable across detail pages with schema.org microdata.
- Custom 404 pages provide clear next-action CTAs instead of the default Next.js 404.
- All pages render server-side with direct Prisma access (no API waterfalls), parse JSON fields (specs/processSteps) before passing to client cards.
- Industrial dark navy + amber accent theme honored consistently (no blue/indigo, no emoji, Lucide icons only).
- Lint clean (0 errors, 0 warnings). Smoke tests pass.
- Next: detail pages are end-to-end functional. Combined with the existing public site (Task 7-10), admin CMS (Task 11-12), and API routes (Task 5-6), the B2B website for CV. DUTA ENGINEERING now has a complete catalog browsing experience from list → detail → inquiry.
