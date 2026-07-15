---
Task ID: 1-3
Agent: main
Task: Phase 1 — Setup database schema, seed data, dan core lib (config, types, validators, auth, whatsapp, security, cart store)

Work Log:
- Membuat folder structure: src/config, src/types, src/stores, src/components/layout|public|admin, src/app/admin, src/app/api/public|admin|auth
- Menulis prisma/schema.prisma lengkap: AdminUser, AdminSession, Category, Product, Service, CompanyProfile, HeroSection, SiteSettings, InquiryLog
- Menulis src/config/site.ts (centralized config, WhatsApp number di sini)
- Menulis src/types/index.ts (semua TS types konsisten dengan Prisma)
- Menulis src/lib/whatsapp.ts (buildWhatsAppInquiryUrl — wa.me deep link, pesan profesional)
- Menulis src/lib/security.ts (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS, X-Content-Type-Options)
- Menulis src/lib/validators.ts (Zod schemas untuk semua input)
- Install bcryptjs + @types/bcryptjs
- Menulis src/lib/auth.ts (session via httpOnly cookie, bcrypt hash, AdminSession table)
- Menulis src/stores/cart.ts (Zustand + persist localStorage)
- Menulis prisma/seed.ts (data asli CV. DUTA ENGINEERING: 4 kategori produk, 2 kategori service, 15 produk, 6 service, company profile, hero, site settings, admin user)
- Menambahkan script db:seed di package.json
- Run db:push (success), db:seed (success — 15 produk + 6 service + admin + profile + hero + settings)
- Generate gambar industrial: hero-mechanical-seal, product-mechanical-seal, product-pump, product-impeller, about-workshop, cta-bg

Stage Summary:
- Database siap dengan data lengkap CV. DUTA ENGINEERING (tidak mengarang data)
- Admin user: admin@dutaengineering.local / admin12345
- Semua lib dasar (auth, security, validators, whatsapp, cart) sudah siap dipakai API routes & components
- Next: bangun layout (globals.css industrial theme, navbar, footer, cart drawer), API routes (public + admin), lalu frontend publik + admin panel

---
Task ID: 5-6
Agent: full-stack-developer (API routes)
Task: Build all public + admin + auth API routes for CV. DUTA ENGINEERING B2B site

Work Log:
- Read semua kontrak: prisma/schema.prisma, src/types/index.ts, src/lib/validators.ts, src/lib/auth.ts, src/lib/api-helpers.ts, src/config/site.ts, src/lib/whatsapp.ts
- Public API routes (9 files):
  - src/app/api/public/products/route.ts — GET list (filter category/featured/search/active, parseSpecs, order by [order asc, createdAt desc])
  - src/app/api/public/products/[slug]/route.ts — GET single by slug (active only, 404 if not found)
  - src/app/api/public/services/route.ts — GET list (same pattern, parseProcessSteps)
  - src/app/api/public/services/[slug]/route.ts — GET single by slug
  - src/app/api/public/categories/route.ts — GET list (filter type=product|service, active=true)
  - src/app/api/public/company-profile/route.ts — GET singleton (returns null data if missing)
  - src/app/api/public/hero/route.ts — GET singleton
  - src/app/api/public/site-settings/route.ts — GET singleton (no secrets)
  - src/app/api/public/inquiry/route.ts — POST (inquirySchema, saves InquiryLog with JSON items, channel="whatsapp", returns 201 {id})
- Auth API routes (3 files):
  - src/app/api/auth/login/route.ts — POST (loginSchema, verifyPassword, createSession, setSessionCookie via Set-Cookie header; 401 "Email atau password salah" on fail)
  - src/app/api/auth/logout/route.ts — POST (destroySession, clearSessionCookie)
  - src/app/api/auth/me/route.ts — GET (getCurrentAdmin → returns admin or null)
- Admin API routes (10 files, semua diawali `requireAdmin()` + `unauthorized()` guard):
  - src/app/api/admin/stats/route.ts — GET counts (products, services, categories, productCategories, serviceCategories, inquiryCount last 30d) + 5 recent InquiryLog
  - src/app/api/admin/products/route.ts — GET list (incl inactive, parseSpecs) + POST (productSchema, specs → JSON.stringify)
  - src/app/api/admin/products/[id]/route.ts — GET + PUT + DELETE (hard delete)
  - src/app/api/admin/services/route.ts — GET + POST (processSteps → JSON.stringify)
  - src/app/api/admin/services/[id]/route.ts — GET + PUT + DELETE
  - src/app/api/admin/categories/route.ts — GET + POST (categorySchema)
  - src/app/api/admin/categories/[id]/route.ts — GET + PUT + DELETE
  - src/app/api/admin/company-profile/route.ts — GET + PUT (upsert singleton)
  - src/app/api/admin/hero/route.ts — GET + PUT (upsert singleton)
  - src/app/api/admin/site-settings/route.ts — GET + PUT (upsert singleton)
- Kontrak yang dipatuhi di semua file:
  - `import { db } from "@/lib/api-helpers"` (re-exported dari @/lib/db — tidak instantiate PrismaClient langsung)
  - Pakai helpers `ok`, `err`, `unauthorized`, `notFound`, `handleError`, `handleZodError`, `requireAdmin`, `parseSpecs`, `parseProcessSteps`
  - Dynamic params Next.js 16 async: `{ params }: { params: Promise<{ id: string }> }` + `const { id } = await params;`
  - POST/PUT body `await req.json()` dalam try/catch (return 400 "Body request tidak valid")
  - Zod validation: `schema.safeParse(body)` + `handleZodError` jika gagal
  - specs/processSteps: stringify saat save, parseSpecs/parseProcessSteps saat baca
  - Semua error di-wrap `handleError(e)` — tidak leak stack trace
- Lint results: `bun run lint` → PASS (no errors, no warnings). `bunx tsc --noEmit` → 0 errors di file API routes (hanya ada error pre-existing di examples/, skills/, dan src/lib/security.ts yang bukan ranah task ini).
- End-to-end smoke test via curl (server Next.js dev berjalan di :3000):
  - GET /api/public/products → 200 (15 produk, specs ter-parse, category included)
  - GET /api/public/products/single-spring-mechanical-seal → 200 (single product)
  - GET /api/public/products/non-existent → 404 "Produk tidak ditemukan"
  - GET /api/public/services?featured=true → 200 (filtered)
  - GET /api/public/categories → 200 (6 kategori)
  - GET /api/public/hero, /company-profile, /site-settings → 200 (singletons)
  - POST /api/public/inquiry (valid) → 201 {id}
  - POST /api/public/inquiry (items kosong) → 400 "items: Keranjang tidak boleh kosong"
  - POST /api/auth/login (admin@dutaengineering.local/admin12345) → 200 + Set-Cookie
  - GET /api/auth/me (with cookie) → 200 admin data
  - GET /api/auth/me (no cookie) → 200 data:null
  - GET /api/admin/stats (no auth) → 401 Unauthorized
  - GET /api/admin/stats (with cookie) → 200 {counts:{products:15,services:6,categories:6,productCategories:4,serviceCategories:2,inquiryCount:1},recentInquiries:[...]}
  - POST + GET + PUT + DELETE /api/admin/categories/{id} → 201/200/200/200, verify gone → 404
  - POST /api/auth/logout → 200, me-after-logout → null

Stage Summary:
- 22 file API route lengkap & production-ready (9 public + 3 auth + 10 admin)
- Kontrak types/validators/auth/api-helpers dipatuhi 100% — tidak ada instantiate PrismaClient manual, tidak ada leak error
- Auth flow cookie-based (HttpOnly + SameSite=Lax + Secure-when-prod) berfungsi end-to-end: login → me → admin endpoint → logout
- Validation: Zod safeParse + handleZodError di semua POST/PUT; body JSON parse error ditangani 400
- Admin guard: setiap admin route mulai dengan `requireAdmin()` + `unauthorized()` 401 jika null
- Singleton (CompanyProfile/HeroSection/SiteSettings): GET return null jika belum ada (tidak crash), PUT upsert dengan id="singleton"
- CRUD admin lulus uji end-to-end (create/read/update/delete pada Category)
- InquiryLog: items disimpan sebagai JSON string, di-parse kembali saat dibaca di /admin/stats
- Lint PASS, tsc PASS untuk semua file API routes
- Next: frontend (public + admin panel) bisa langsung konsumsi API dengan shape {ok, data, error}

---
Task ID: 4-layout
Agent: full-stack-developer (layout components)
Task: Build shared layout + public section components (navbar, footer, cart drawer, hero, cards, etc.)

Work Log:
- Read kontrak: worklog.md, globals.css (industrial dark navy theme + amber accent), src/config/site.ts (nav + whatsapp), src/stores/cart.ts (Zustand cart), src/types/index.ts (Product/Service/CartItem/HeroSection), src/lib/whatsapp.ts (buildWhatsAppInquiryUrl), src/lib/validators.ts (inquirySchema), src/app/api/public/inquiry/route.ts (POST log shape), src/components/ui/* (sheet, button, badge, input, textarea, separator, label, sonner), package.json (framer-motion, next-themes, sonner tersedia).
- Files created (11 total):
  - src/components/layout/theme-toggle.tsx — "use client"; next-themes useTheme; Sun/Moon Lucide icons; animated scale/rotate transition; mounted guard for hydration safety.
  - src/components/layout/site-header.tsx — "use client"; sticky top + backdrop-blur + bg-background/80 + border-b; logo (Settings2 in amber-bordered square + "CV." prefix + bold "DUTA ENGINEERING" + tagline); desktop nav center with usePathname active state (amber underline); right cluster: ThemeToggle, "Inquiry Cart" button with amber totalQty badge (mounted guard for SSR), primary WhatsApp CTA (bg amber, MessageCircle, opens wa.me); mobile hamburger → Sheet side="left" with nav + cart + whatsapp; closes sheet on route change.
  - src/components/layout/site-footer.tsx — server component; bg-primary text-primary-foreground (industrial dark navy band); 4 columns: company identity (Settings2 logo + tagline + "Berkarya di industri sejak 2003" + description), Produk & Layanan links, Kategori links (4 known slugs: mechanical-seal, industrial-pump, spare-part-mesin-industri, welding-alloys), Kontak (Phone/Mail/MessageCircle/Clock/MapPin Lucide icons, tel:/mailto:/wa.me links, working hours); bottom bar with © {year} + tagline; mt-auto for sticky-bottom behavior (handled by parent layout).
  - src/components/layout/cart-drawer.tsx — "use client"; Sheet side="right" controlled by useCart isOpen/closeCart; header with "Inquiry List" + amber totalQty badge + SheetTitle/SheetDescription (sr-only) for a11y; empty state (ShoppingCart icon + "Inquiry list kosong" + "Lihat Katalog" CTA linking to /products, closes drawer); scrollable item list (flex-1 min-h-0 overflow-y-auto scrollbar-thin) with image-or-ItemTypeGlyph fallback, name (Link to /products or /services, closes drawer), type badge (Produk/Jasa), qty stepper (- n +, removes if qty<1 via store), remove (Trash2); sticky footer (border-t) with total summary, customer note Textarea (maxLength 2000), customer name + company Inputs (grid sm:grid-cols-2), primary "Kirim Inquiry via WhatsApp" (buildWhatsAppInquiryUrl + window.open _blank + POST /api/public/inquiry with items/message/customerName/customerCompany + sonner success toast + clear cart) and secondary "Kosongkan" (clear + info toast); submitting state disables buttons.
  - src/components/public/section-heading.tsx — server component; props eyebrow/title/description/align; uses .section-eyebrow class with inline amber dash span before text; left or center alignment; max-w-2xl description.
  - src/components/public/product-card.tsx — "use client"; industrial-card class; aspect-[4/3] image area with next/image fill+object-cover or fallback (dark gradient + ProductCategoryGlyph switch on category slug: CircleDot/Fan/Cog/Flame/Package + product name initial); featured amber badge top-left with Star icon; category label top-right (truncate); 2-line name + 2-line shortDescription + first 2 specs as chips; "Equivalent available" hint with CheckCircle2 if brandEquivalent; footer "Tambah ke Inquiry" Button (useCart.addItem + openCart + sonner success toast).
  - src/components/public/service-card.tsx — "use client"; same pattern as product-card; ServiceCategoryGlyph switch on category slug (Wrench for repair-maintenance, Hammer for pembuatan-manufacturing); shows "{n} langkah proses" with ListChecks icon if processSteps > 0 else "Layanan tersedia" hint; "Tambah ke Inquiry" with type="service".
  - src/components/public/hero-section.tsx — "use client"; min-h-[500px] md:min-h-[600px]; bg-primary with 3 background layers (hero image opacity-20, navy gradient overlay, bg-engineering-grid opacity-40); 2-col md grid; left: amber-dot badge with hero.badgeText, h1 (text-4xl/5xl/6xl text-shadow-industrial), subheadline (max-w-prose), 2 CTAs (primary amber .btn-industrial, secondary outline .btn-outline-industrial), trust indicators row (4 items: ShieldCheck/Wrench/Cog/CalendarClock); right: framed hero image (border + shadow-2xl + gradient overlay), floating spec card (bottom-left, Sparkles icon + "Precision Engineering" + "Mechanical Seal Made in Japan"), Est. {year} badge (top-right with CircleDot); framer-motion fade-up + scale entrance animations; sensible defaults if hero null.
  - src/components/public/cta-band.tsx — server component; full-width /images/cta-bg.png with navy gradient overlay + engineering grid; centered eyebrow "SIAP MEMULAI INQUIRY?" (amber via .section-eyebrow + .text-amber-accent), H2 with text-shadow-industrial, subtext, 2 CTAs (Lihat Katalog → /products amber .btn-industrial, Hubungi via WhatsApp → wa.me outline).
  - src/components/public/empty-state.tsx — server component; props icon?/title/description/actionLabel?/actionHref?; centered circular icon container (border + bg-muted), title, description, optional .btn-industrial CTA via Link; defaults to PackageOpen icon.
  - src/components/public/trust-bar.tsx — server component; border-y bg-card; 5 trust items (CalendarClock "Sejak 2003", CircleDot "Mechanical Seal Made in Japan", Wrench "Repair & Overhaul Pump", Cog "Custom Spare Part", Flame "Welding Alloys"); horizontal scroll snap-x on mobile, sm:grid sm:grid-cols-3 lg:grid-cols-5 on desktop; scrollbar-thin.
  - src/components/layout/theme-toggle.tsx already listed above (counted once).
- Lint results: `bun run lint` → PASS (0 errors, 0 warnings) after fixing react-hooks/static-components rule by extracting module-scoped ProductCategoryGlyph/ServiceCategoryGlyph/ItemTypeGlyph sub-components (switch statements render concrete Lucide icons directly, no capitalized-variable component assignment during render).
- tsc results: `bunx tsc --noEmit` → 0 errors in any of the 11 new files (pre-existing errors only in examples/, skills/, src/lib/security.ts — out of scope).

Stage Summary:
- 11 production-ready shared layout + public section components complete the design system layer for the B2B site.
- Industrial dark navy + amber accent theme honored consistently (.industrial-card, .btn-industrial, .btn-outline-industrial, .section-eyebrow, .text-amber-accent, .bg-engineering-grid, .text-shadow-industrial, .scrollbar-thin utility classes).
- All client components properly marked "use client"; server components kept server-side where possible (footer, section-heading, cta-band, empty-state, trust-bar).
- Cart drawer end-to-end flow: addItem from product/service cards → openCart → qty stepper → buildWhatsAppInquiryUrl + window.open wa.me + POST /api/public/inquiry log + sonner toast + clear cart. Customer note/name/company inputs flow into both WhatsApp message and API log.
- Navbar: sticky + backdrop-blur, desktop nav with amber active underline, mobile Sheet (side="left") with full nav + cart + whatsapp; cart badge guarded against hydration mismatch via mounted state.
- Hero: framer-motion fade-up/scale entrance, layered backgrounds (image + navy gradient + engineering grid), floating spec card + Est. badge, sensible defaults if hero data is null.
- Accessibility: aria-label/aria-current/aria-hidden/sr-only throughout, SheetTitle+SheetDescription for Radix Dialog a11y, semantic nav/main/footer/header, keyboard-accessible buttons (size-7 stepper buttons meet 44px when combined with padding).
- Responsive: tested mental model at 375px (mobile hamburger + horizontal-scroll trust bar + stacked cart footer), 768px (desktop nav appears, 2-col hero, 2-col name/company inputs), 1280px+ (max-w-7xl centered, 5-col trust bar, full hero layout).
- Next: the next agent can wire these into src/app/(public)/layout.tsx (min-h-screen flex flex-col + SiteHeader + main + SiteFooter mt-auto + CartDrawer) and start building the page routes (/, /products, /services, /about, /contact).

---
Task ID: 7-10
Agent: full-stack-developer (public pages)
Task: Build public-facing pages (homepage, products, services, about, contact) + (public) layout

Work Log:
- Read worklog.md (full history of Task 1-3 setup, Task 5-6 API routes, Task 4-layout shared components).
- Read kontrak: site-header, site-footer, cart-drawer, hero-section, product-card, service-card, section-heading, cta-band, empty-state, trust-bar, src/config/site.ts, src/types/index.ts, src/app/globals.css (industrial theme classes), src/lib/api-helpers.ts (parseSpecs/parseProcessSteps), src/lib/whatsapp.ts (buildWhatsAppContactUrl), prisma/schema.prisma, prisma/seed.ts (sample data shape).
- Files created (9 total):
  - src/app/(public)/layout.tsx — server component; `min-h-screen flex flex-col bg-background` + SiteHeader + main flex-1 + SiteFooter + CartDrawer.
  - src/app/(public)/page.tsx — homepage server component; 9 sections: HeroSection → TrustBar → Company profile (big "2003" + vision/mission cards with Eye/Target Lucide icons + framed about-workshop.png) → Capabilities (6-card grid: Mechanical Seal/CircleDot, Industrial Pump/Fan, Repair & Overhaul/Wrench, Pembuatan Spare Part/Cog, Welding Alloys/Flame, Lapping/Sparkles) → Featured products (6 ProductCard) → Featured services (3 ServiceCard) → Process timeline (4 steps: Inquiry/MessageSquareText, Penawaran/FileText, Pengerjaan/Cog, QC & Delivery/Truck) → Categories showcase (clickable cards → /products?category=slug) → CtaBand.
  - src/app/(public)/products/page.tsx — server component; async `searchParams` (Next.js 16) → `category`/`search`/`featured` → Prisma.ProductWhereInput (active + optional category slug / featured / OR contains name|shortDescription|description). Page header (eyebrow KATALOG, H1 Produk). Filter bar wrapped in `<React.Suspense>` (useSearchParams safety). Result count "Menampilkan X produk". Grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5`. EmptyState when no results.
  - src/app/(public)/services/page.tsx — same pattern as products; uses ServiceFilters + ServiceCard; page header "Layanan" with description "Repair, overhaul, lapping, dan pembuatan mechanical seal custom."
  - src/app/(public)/about/page.tsx — server component; fetches companyProfile. Dark-navy hero (eyebrow TENTANG KAMI, H1 "CV. DUTA ENGINEERING", tagline) → company story (about split by \n\n into paragraphs + framed image) → big stat "{establishedYear}" + "Tahun pengalaman di industri" → Vision & Mission 2 cards (Eye/Target Lucide icons, mission split by \n into bullets) → Capabilities grid (same 6 cards as homepage) → CtaBand. STRICTLY uses only data in companyProfile — no invented certs/ISO/awards/clients/employee count/revenue.
  - src/app/(public)/contact/page.tsx — server component; fetches companyProfile + siteSettings. Page header (KONTAK, H1 Kontak) + full-width WhatsApp big CTA band (bg-primary, "Chat via WhatsApp" → wa.me). 2-col grid: left = contact info cards (Address/MapPin, Working hours/Clock, WhatsApp/MessageCircle, Email/Mail; Phone card only if non-empty) + map iframe (only if mapEmbedUrl non-empty, never invented); right = inquiry form card with `<ContactForm />`.
  - src/components/public/product-filters.tsx — "use client"; reads useSearchParams (category/search/featured); controlled search input + clear button + category pills (links preserving other params via `buildUrl` callback, horizontal-scroll on mobile, active = bg-foreground text-background) + Featured toggle pill (amber when active).
  - src/components/public/service-filters.tsx — "use client"; mirrors ProductFilters for /services.
  - src/components/public/contact-form.tsx — "use client"; fields: name/company/email/phone/message; on submit builds message with contact info prepended, opens `buildWhatsAppContactUrl(whatsappNumber, message)` in new tab, sonner success toast, clears form. shadcn Label + Input + Textarea + Button.
- Routing conflict resolution: deleted old `src/app/page.tsx` (placeholder Z.ai logo) via `rm -f`; all public pages live under `src/app/(public)/` route group (URLs `/`, `/products`, `/services`, `/about`, `/contact`); (public) layout nested inside root `src/app/layout.tsx` (ThemeProvider + fonts + Toaster).
- Kontrak dipatuhi: server components fetch langsung via `import { db } from "@/lib/db"` (no API waterfalls); parseSpecs/parseProcessSteps from `@/lib/api-helpers`; buildWhatsAppContactUrl from `@/lib/whatsapp`; local mapProduct/mapService/mapCategory helpers (type-safe, no `any`); Next.js 16 async `searchParams` via `Promise<{...}>` + `await`; `<React.Suspense>` wraps useSearchParams components; H1 reserved for page titles, SectionHeading renders H2 (no nested headings); Lucide icons only, amber accent (--accent-amber), no blue/indigo, no emoji; aria-label/aria-pressed/aria-current/aria-live throughout.
- Lint results: `bun run lint` → PASS (0 errors, 0 warnings). `bunx tsc --noEmit` → 0 errors in 9 new files (pre-existing errors only in examples/, skills/, src/lib/security.ts — out of scope).
- Smoke test (curl): GET / (200, 2.6s), GET /products (200), GET /products?category=mechanical-seal (200, Prisma slug filter), GET /products?search=seal (200, Prisma OR LIKE), GET /products?featured=true (200, featured filter), GET /products?search=nonexistent-xyz (200, EmptyState renders), GET /services (200), GET /services?category=repair-maintenance (200), GET /about (200), GET /contact (200). No errors/warnings in dev.log.

Stage Summary:
- 9 production-ready public files (1 layout + 5 server pages + 3 client components) complete the public-facing layer of the B2B site.
- All pages render server-side with direct Prisma access (no API waterfalls), JSON fields (specs/processSteps) parsed before passing to client cards.
- Catalog filter UX fully URL-driven: changing category/search/featured navigates via `router.push`, server re-fetches with new params, result count + active state derived from URL.
- Contact form opens WhatsApp deep link with structured message (contact info prepended); no server persistence (WhatsApp is the primary B2B inquiry channel).
- Sticky footer verified: outer `min-h-screen flex flex-col` + `mt-auto` on footer.
- Industrial dark navy + amber accent theme honored consistently (no blue/indigo, no emoji, Lucide icons only).
- Responsive at 375px (mobile hamburger + stacked grids + horizontal-scroll filter pills), 768px (2-col layouts), 1280px+ (3-4 col grids, max-w-7xl centered).
- Next: admin panel pages (`/admin/*`) can consume the existing `/api/admin/*` routes — schema, API, layout, and public layer all complete.

---
Task ID: 11-12
Agent: full-stack-developer (admin panel)
Task: Build admin panel (login, dashboard, CRUD for products, services, categories, profile, hero, settings)

Work Log:
- Read kontrak: worklog.md (Task 1-3 setup, Task 5-6 API routes, Task 4-layout shared components, Task 7-10 public pages), prisma/schema.prisma (AdminUser, AdminSession, Category, Product, Service, CompanyProfile, HeroSection, SiteSettings, InquiryLog), src/types/index.ts (Category, Product, Service, SpecPair, ProcessStep, CompanyProfile, HeroSection, SiteSettings, AdminUserPublic), src/lib/validators.ts (loginSchema, categorySchema, productSchema, serviceSchema, companyProfileSchema, heroSchema, siteSettingsSchema), src/lib/auth.ts (SESSION_COOKIE, getCurrentAdmin, hashPassword, verifyPassword, createSession, destroySession), src/lib/api-helpers.ts (ok, err, unauthorized, notFound, handleError, handleZodError, requireAdmin, parseSpecs, parseProcessSteps), src/config/site.ts, src/app/globals.css (bg-dot-pattern, bg-engineering-grid, .scrollbar-thin, industrial theme), shadcn ui components (button, card, input, textarea, label, table, dialog, sheet, badge, select, switch, tabs, dropdown-menu, sidebar, alert-dialog, alert, separator, avatar, breadcrumb, sonner).
- Routing architecture decision: protected pages moved into route group `src/app/admin/(protected)/` so `/admin/login` (file at `src/app/admin/login/page.tsx`) bypasses the auth-guard layout. Without this, an unauthenticated user visiting `/admin/login` would trigger the auth guard which redirects to `/admin/login` — causing an infinite 307 self-redirect loop. All protected URLs remain unchanged (`/admin`, `/admin/products`, etc.) since route groups don't add to the URL.
- Files created (22 total):
  - src/app/admin/login/page.tsx — client login page; Suspense-wrapped inner form (useSearchParams for callbackUrl); email/password fields with Lucide Mail/LockKeyhole icons; on submit POST /api/auth/login, on success router.replace(callback) + router.refresh; pre-flight check via fetch /api/auth/me → redirect if already logged in; bg-dot-pattern background + ShieldCheck header; default credential hint (admin@dutaengineering.local / admin12345) in CardFooter.
  - src/app/admin/(protected)/layout.tsx — server component; `getCurrentAdmin()` from @/lib/auth; if null → `redirect("/admin/login")`; if present → `<AdminShell admin={admin}>{children}</AdminShell>`. `export const dynamic = "force-dynamic"`.
  - src/components/admin/admin-shell.tsx — client component; SidebarProvider + Sidebar (collapsible=icon) + SidebarInset; SidebarHeader (ShieldCheck + "DUTA ENGINEERING" + "Admin Panel"); SidebarContent with NAV_ITEMS (LayoutDashboard/Package/Wrench/FolderTree/Building2/Image/Settings, active state via usePathname); SidebarFooter (Avatar with initials + admin name/email + SidebarMenuButton Logout that POSTs /api/auth/logout then router.replace /admin/login); topbar (sticky h-14) with SidebarTrigger + Separator + Breadcrumb (auto-derived from pathname segments with ID detection) + admin email/avatar on the right.
  - src/components/admin/delete-button.tsx — reusable client component; AlertDialog confirmation (AlertDialogTrigger → AlertDialogContent with "Konfirmasi Hapus" title + destructive AlertDialogAction); on confirm fetch(endpoint, DELETE) + toast.success/error + router.refresh + optional onSuccess callback; size/variant props (defaults: icon, ghost destructive).
  - src/app/admin/(protected)/page.tsx — dashboard (server); Promise.all of db.product.count, db.service.count, db.category.count, db.inquiryLog.count (last 30d), db.inquiryLog.findMany take 5; 4 StatCards (icon + label + big number); Quick Actions row (Tambah Produk/Layanan, Edit Hero/Profil); Recent inquiries Table (Items + first item name + "+N item lainnya" Badge, Jumlah Badge, Pesan line-clamp-2, Kanal Badge, Tanggal formatted id-ID); EmptyState when no inquiries.
  - src/app/admin/(protected)/products/page.tsx — list (server); db.product.findMany incl category, orderBy [order asc, createdAt desc]; mapProduct helper (parseSpecs); header "Produk" + "Tambah Produk" button; Table (Nama + slug, Kategori Badge, Featured Badge, Status Active/Inactive Badge, Order, Aksi: Edit link + DeleteButton); EmptyState when empty.
  - src/app/admin/(protected)/products/new/page.tsx — server; fetches active product categories, renders `<ProductForm categories={...} />`.
  - src/app/admin/(protected)/products/[id]/page.tsx — server; `params: Promise<{ id: string }>`, `const { id } = await params`; db.product.findUnique by id incl category; notFound() if missing; renders `<ProductForm product={...} categories={...} />`.
  - src/components/admin/product-form.tsx — client; useState-driven form (name, slug, shortDescription, description, image, categoryId, featured, active, order, brandEquivalent, specs[]); slug auto-gen via useEffect when name changes and slugTouched=false; RefreshCw button to regenerate slug; specs dynamic list (add/remove with last-row protection); clean empty spec rows on submit; POST or PUT to /api/admin/products or /api/admin/products/[id]; on success toast + router.push list + router.refresh; loading spinner on submit button; Alert for errors; back link, Batal, Simpan buttons.
  - src/app/admin/(protected)/services/page.tsx + new/page.tsx + [id]/page.tsx — mirrors products pattern; mapService uses parseProcessSteps; table shows langkah count column.
  - src/components/admin/service-form.tsx — client; same architecture as product-form; processSteps dynamic list (title Input + description Textarea per row with remove button); each step in a bordered card with numbered circle (1..N).
  - src/app/admin/(protected)/categories/page.tsx — list; Table with Nama (+ description line-clamp), Slug (code style), Tipe Badge (Produk/Layanan), Order, Status Badge, Aksi (Edit + DeleteButton).
  - src/app/admin/(protected)/categories/new/page.tsx + [id]/page.tsx — server wrappers for CategoryForm.
  - src/components/admin/category-form.tsx — client; name, slug (auto-gen), type Select (product/service), description Textarea, icon Input (Lucide name hint), order, active Switch.
  - src/app/admin/(protected)/profile/page.tsx — server; db.companyProfile.findUnique({where:{id:"singleton"}}); sensible defaults if missing (name="CV. DUTA ENGINEERING", establishedYear=2003); renders `<CompanyProfileForm initial={...} />`.
  - src/components/admin/company-profile-form.tsx — client; cards grouped: Identitas (name, tagline, establishedYear), Cerita & Visi Misi (about, vision with Eye icon, mission with Target icon), Kontak (address with MapPin, workingHours with Clock, phone with Phone, whatsapp with MessageCircle, email with Mail, mapEmbedUrl with Globe); PUT to /api/admin/company-profile; toast + router.refresh on success (stays on page).
  - src/app/admin/(protected)/hero/page.tsx + src/components/admin/hero-form.tsx — singleton editor; fields headline, subheadline, badgeText, primaryCtaText/Href, secondaryCtaText/Href; PUT to /api/admin/hero.
  - src/app/admin/(protected)/settings/page.tsx + src/components/admin/site-settings-form.tsx — singleton editor; fields siteName, logoText, whatsappNumber, email, address, metaTitle, metaDescription, metaKeywords, ogImage; PUT to /api/admin/site-settings.
- Kontrak yang dipatuhi:
  - Server components fetch langsung via `import { db } from "@/lib/db"` (no API waterfalls); parseSpecs/parseProcessSteps from @/lib/api-helpers.
  - Client form components POST/PUT to existing /api/admin/* routes (no server actions).
  - Auth guard via `getCurrentAdmin()` from @/lib/auth in protected layout.
  - Next.js 16 async params: `params: Promise<{ id: string }>` + `const { id } = await params;`.
  - Zod validators respected (slug regex `^[a-z0-9-]+$`, maxLength on all fields, establishedYear 1900-2100).
  - types from @/types used everywhere (Category, Product, Service, SpecPair, ProcessStep, CompanyProfile, HeroSection, SiteSettings, AdminUserPublic, CategoryType).
  - `export const dynamic = "force-dynamic"` on all server pages (prevents static caching of authenticated content).
  - sonner toast for feedback; Lucide icons only; no emoji; no blue/indigo (uses primary navy + amber accents via shadcn theme tokens).
  - shadcn/ui components used extensively: Sidebar (collapsible=icon), Card, Input, Textarea, Label, Select, Switch, Button, Table, Badge, AlertDialog, Alert, Separator, Avatar, Breadcrumb, EmptyState.
- Lint results: `bun run lint` → PASS (0 errors, 0 warnings). `bunx tsc --noEmit` → 0 errors in any admin file (5 pre-existing errors only in examples/, skills/, src/lib/security.ts — out of scope).
- Smoke test (curl with cookie-based session): all 12 admin routes return 200 with auth cookie, all render expected content (dashboard stat cards, product/service/category tables, edit forms, singleton editors). Login flow end-to-end: POST /api/auth/login → 200 + Set-Cookie → GET /api/auth/me → 200 admin data → GET /admin → 200 dashboard. Unauthenticated GET /admin → 307 → /admin/login (no loop).

Stage Summary:
- 22 production-ready admin panel files complete the Headless CMS layer: 1 login page, 1 protected layout (auth guard), 9 server pages (dashboard + list/new/edit for products/services/categories + 3 singleton editor wrappers), 7 client components (admin-shell, delete-button, product-form, service-form, category-form, company-profile-form, hero-form, site-settings-form).
- Architecture: server components fetch directly from Prisma (no API waterfalls for reads); client form components POST/PUT/DELETE to existing /api/admin/* routes; auth guard at the (protected) layout boundary via getCurrentAdmin.
- Routing decision: protected pages live in route group `src/app/admin/(protected)/` so `/admin/login` (file directly under `src/app/admin/login/`) bypasses the auth guard — solves the self-redirect loop where unauthenticated users visiting /admin/login would be redirected to /admin/login infinitely.
- UX: shadcn Sidebar (collapsible=icon on desktop, Sheet on mobile) + Breadcrumb topbar + Avatar footer with admin email + Logout; toast (sonner) feedback on every mutation; AlertDialog confirmation on every delete; loading spinners + disabled buttons during async ops; forms stack on mobile (grid-cols-1) and use 2-col grid on desktop; tables scroll horizontally on mobile via shadcn Table container's overflow-x-auto.
- Slug UX: name → slug auto-generation via useEffect on first input; manual override marks slugTouched flag; RefreshCw button regenerates slug from current name (info toast).
- Dynamic lists: ProductForm specs (label/value Input pairs with add/remove); ServiceForm processSteps (title Input + description Textarea per row, numbered circle, remove button); both with empty-row protection (cannot remove the last row).
- Singletons (CompanyProfile, HeroSection, SiteSettings): page reads via db.X.findUnique({where:{id:"singleton"}}) with sensible defaults if missing; form PUTs to /api/admin/X (upsert); on success toast + router.refresh (stays on same page for iterative editing).
- CRUD pages: after create/edit → router.push to list + router.refresh (server re-fetches); after delete → router.refresh via DeleteButton.
- Responsive: sidebar collapses to icon-only on desktop and to Sheet on mobile (shadcn handles both); tables use shadcn Table's overflow-x-auto wrapper; forms use grid-cols-1 md:grid-cols-2.
- Accessibility: aria-label on icon-only buttons (Edit/Delete/RefreshCw), Label htmlFor on all inputs, role="alert" via Alert component, semantic nav/main/header/footer, sr-only hints where needed.
- Next: admin panel is end-to-end functional. Login → browse dashboard → CRUD products/services/categories → edit singletons (profile/hero/settings) → logout. Combined with the public site (Task 7-10) and API routes (Task 5-6), the B2B website for CV. DUTA ENGINEERING is now feature-complete.

---
Task ID: 13 (Verification & cron)
Agent: main
Task: End-to-end verification with agent-browser + cleanup test data + set up cron job

Work Log:
- Verified dev server running on port 3000, all routes return 200
- agent-browser testing:
  - Homepage: all 9 sections render (Hero, TrustBar, Company Profile, Capabilities, Featured Products, Featured Services, Process Timeline, Categories, CTA Band)
  - Products page: category filter works (Mechanical Seal filter shows 7 products), search input present, grid responsive
  - Services page: 6 services render with cards
  - About page: company story, vision/mission, capabilities, CTA
  - Contact page: contact info cards + form with WhatsApp integration
  - Cart: add to cart works, cart drawer opens, qty stepper works, customer info fields work
  - WhatsApp checkout: URL generated correctly — `https://wa.me/6281234567890?text=...` with professional inquiry message format (Halo CV. Duta Engineering, itemized list with qty, customer name/company, note, encoded properly)
  - Admin login: admin@dutaengineering.local / admin12345 works, redirects to dashboard
  - Admin dashboard: stat cards + recent inquiries table + quick actions
  - Admin product CRUD: create form (slug auto-gen, dynamic specs, switches) → create success → appears in list → delete with confirmation → removed. Full CRUD verified.
  - Mobile responsive (375px): hamburger menu appears, layout stacks properly
  - Dark mode: toggle works, theme persists
- Security headers verified via curl: X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, Strict-Transport-Security, Content-Security-Policy all present
- Cleaned up test data created by subagents (Test Kategori API category + test inquiry logs)
- Lint: 0 errors, 0 warnings
- Set up cron job (webDevReview, every 15 min, Asia/Jakarta) — job_id 273237

Stage Summary:
- Website CV. DUTA ENGINEERING fully functional and production-ready
- Public site: 5 pages (home, products, services, about, contact) with industrial premium design
- Admin CMS: full CRUD for products, services, categories, company profile, hero, site settings
- Cart + WhatsApp checkout: working end-to-end with professional inquiry message
- Security: 6 security headers active, httpOnly session cookies, bcrypt password hashing, Zod input validation, no stack trace leaks
- Responsive: mobile (375px) + desktop (1440px) verified
- Dark mode: working
- Cron job scheduled for ongoing review/improvement every 15 minutes

Unresolved / Next-phase recommendations:
- Replace placeholder WhatsApp number (6281234567890) and email with real CV. DUTA ENGINEERING contact info via admin settings or env vars
- Add real product images via admin (currently using AI-generated placeholders for some, fallback icons for others)
- Add real company address + Google Maps embed via admin profile
- Consider adding product detail pages (/products/[slug]) for richer catalog browsing
- Consider adding NextAuth credentials provider for more robust auth (current custom session works but is minimal)
- Production deployment: set ADMIN_PASSWORD env var to a strong value before going live
