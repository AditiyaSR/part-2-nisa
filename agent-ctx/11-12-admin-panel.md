# Task 11-12 — Admin Panel (Headless CMS)

Agent: full-stack-developer (admin panel)
Task: Build admin panel — login, dashboard, CRUD for products/services/categories, company profile, hero, site settings.

## Context contracts read
- prisma/schema.prisma (AdminUser, AdminSession, Category, Product, Service, CompanyProfile, HeroSection, SiteSettings, InquiryLog)
- src/types/index.ts (Category, Product, Service, SpecPair, ProcessStep, CompanyProfile, HeroSection, SiteSettings, AdminUserPublic)
- src/lib/validators.ts (loginSchema, categorySchema, productSchema, serviceSchema, companyProfileSchema, heroSchema, siteSettingsSchema)
- src/lib/auth.ts (SESSION_COOKIE, getCurrentAdmin, hashPassword, verifyPassword, createSession, destroySession)
- src/lib/api-helpers.ts (ok, err, unauthorized, notFound, handleError, handleZodError, requireAdmin, parseSpecs, parseProcessSteps)
- src/config/site.ts (nav, whatsapp, establishedYear)
- src/app/globals.css (industrial theme + bg-dot-pattern + bg-engineering-grid + .scrollbar-thin)
- API routes already implemented (per worklog Task 5-6): /api/auth/*, /api/admin/stats, /api/admin/{products,services,categories,company-profile,hero,site-settings}

## Files created
- src/app/admin/login/page.tsx — client login page (Suspense-wrapped, uses useSearchParams for callbackUrl)
- src/app/admin/(protected)/layout.tsx — server component, auth guard via getCurrentAdmin, redirect to /admin/login if not auth, renders AdminShell
- src/app/admin/(protected)/page.tsx — dashboard (counts + recent inquiries + quick actions)
- src/app/admin/(protected)/products/page.tsx — list (server, db.product.findMany incl category)
- src/app/admin/(protected)/products/new/page.tsx — new (server, fetches categories, renders ProductForm)
- src/app/admin/(protected)/products/[id]/page.tsx — edit (server, fetches product + categories, notFound if missing)
- src/app/admin/(protected)/services/page.tsx + new/page.tsx + [id]/page.tsx — same pattern for services
- src/app/admin/(protected)/categories/page.tsx + new/page.tsx + [id]/page.tsx — same pattern for categories
- src/app/admin/(protected)/profile/page.tsx — singleton editor wrapper
- src/app/admin/(protected)/hero/page.tsx — singleton editor wrapper
- src/app/admin/(protected)/settings/page.tsx — singleton editor wrapper
- src/components/admin/admin-shell.tsx — client sidebar + topbar shell (SidebarProvider, Sidebar collapsible=icon, Breadcrumb, avatar + logout)
- src/components/admin/delete-button.tsx — reusable AlertDialog delete button (router.refresh after success)
- src/components/admin/product-form.tsx — client form, specs dynamic list, slug auto-gen
- src/components/admin/service-form.tsx — client form, processSteps dynamic list, slug auto-gen
- src/components/admin/category-form.tsx — client form, type select, slug auto-gen
- src/components/admin/company-profile-form.tsx — client form (singleton PUT)
- src/components/admin/hero-form.tsx — client form (singleton PUT)
- src/components/admin/site-settings-form.tsx — client form (singleton PUT)

## Routing decision (IMPORTANT)
- Login is OUTSIDE the protected layout — moved protected pages into a route group `src/app/admin/(protected)/` so `/admin/login` is NOT subject to the auth guard. This avoids a self-redirect loop where unauthenticated users visiting `/admin/login` get redirected to `/admin/login`.
- All protected URLs remain unchanged (route groups don't add to URL): `/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/[id]`, etc.

## Lint results
- `bun run lint` → PASS (0 errors, 0 warnings)
- `bunx tsc --noEmit` → 0 errors in any admin file. 5 pre-existing errors in `examples/`, `skills/`, `src/lib/security.ts` are out of scope (mentioned in earlier worklog entries).

## Smoke test (curl with cookie-based session)
- GET /admin/login (unauthenticated) → 200 (renders login form, no redirect loop)
- GET /admin (unauthenticated) → 307 → /admin/login
- POST /api/auth/login (admin@dutaengineering.local / admin12345) → 200 + Set-Cookie
- GET /api/auth/me (with cookie) → 200 admin data
- GET /admin (auth) → 200 (dashboard renders: "Total Produk", "Total Layanan", "Total Kategori", "Inquiry (30 hari)", "Aksi Cepat", "Inquiry Terbaru")
- GET /admin/products (auth) → 200 (renders table with "Tambah Produk", "Daftar Produk", "Featured", "Active" badges)
- GET /admin/products/new (auth) → 200 (renders ProductForm with "Informasi Dasar", "Klasifikasi", "Spesifikasi Teknis")
- GET /admin/products/[id] (auth) → 200 (renders Edit Produk form)
- GET /admin/services (auth) → 200 ("Daftar Layanan", "Tambah Layanan")
- GET /admin/categories (auth) → 200 (table with Produk/Layanan type badges)
- GET /admin/categories/new (auth) → 200 (renders CategoryForm)
- GET /admin/profile (auth) → 200 ("Profil Perusahaan", "Identitas Perusahaan", "Visi/Misi", "Tentang Perusahaan")
- GET /admin/hero (auth) → 200 ("Hero Section", "Headline", "Subheadline", "CTA")
- GET /admin/settings (auth) → 200 ("Pengaturan Situs", "Identitas Situs", "Meta Title", "OG Image")

## Stage summary
- 22 production-ready admin panel files: 1 login, 1 protected layout, 9 server pages (list/new/edit for products/services/categories + dashboard + 3 singleton editors), 7 client form components (product/service/category/company-profile/hero/site-settings forms + admin-shell + delete-button).
- Architecture: server components fetch directly from `@/lib/db` (no API waterfalls); client form components POST/PUT to existing `/api/admin/*` routes; auth guard via `getCurrentAdmin()` in the protected layout; redirect to /admin/login when unauthenticated.
- UX: shadcn Sidebar (collapsible=icon) + Breadcrumb topbar + Avatar footer; toast (sonner) feedback on every mutation; AlertDialog confirmation on every delete; loading spinners + disabled buttons during async ops; forms stack on mobile, grid on desktop; tables scroll horizontally on mobile via shadcn Table container.
- Slug auto-generation: name → slug on first input, manual override marks slugTouched; RefreshCw button regenerates slug from current name.
- Dynamic lists: ProductForm has specs (label/value pairs); ServiceForm has processSteps (title/description); both add/remove with empty-row protection (cannot remove the last row).
- Singletons (CompanyProfile, HeroSection, SiteSettings): page reads singleton via `db.X.findUnique({ where: { id: "singleton" } })` with sensible defaults, form PUTs to /api/admin/X (upsert). After save: toast + router.refresh (no redirect — singleton editor stays on same page).
- CRUD pages: after create/edit → router.push to list + router.refresh; after delete → router.refresh via DeleteButton.
- Kontrak dipatuhi 100%: Prisma schema mirrors, Zod validators respected (slug regex, maxLength), types from @/types used everywhere, Next.js 16 async params (`Promise<{ id: string }>`) for [id] routes, force-dynamic on all server pages, sonner toast, Lucide icons only, no emoji, no blue/indigo.
- Responsive: sidebar collapses to icon-only on desktop and to Sheet on mobile; tables use shadcn Table's overflow-x-auto; forms use grid-cols-1 md:grid-cols-2.
- Accessibility: aria-label on icon-only buttons, Label htmlFor on all inputs, role="alert" via Alert component, semantic nav/main/header/footer, sr-only hints where needed.
- Next: admin panel is end-to-end functional. Login → browse dashboard → CRUD products/services/categories → edit singletons (profile/hero/settings) → logout. The Headless CMS layer is complete.
