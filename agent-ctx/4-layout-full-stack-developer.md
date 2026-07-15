# Task 4-layout — full-stack-developer (layout components)

## Task
Build shared layout + public section components for CV. DUTA ENGINEERING B2B site
(Next.js 16 App Router + TypeScript + Tailwind CSS 4 + shadcn/ui + Lucide React):
navbar, footer, cart drawer, theme toggle, hero, product card, service card,
section heading, CTA band, empty state, trust bar.

## Previous agent context
- Task 1-3 (main): prisma schema + seed (15 produk, 6 service, 6 kategori, admin, singletons),
  src/lib/{auth,validators,api-helpers,whatsapp,security,db}.ts, src/types/index.ts,
  src/config/site.ts, src/stores/cart.ts, generated industrial images.
- Task 5-6 (full-stack-developer API routes): 22 API routes (9 public + 3 auth + 10 admin),
  all `{ok, data, error}` shape, cookie-based admin auth.
- Read `worklog.md` for full history. Read `/agent-ctx/5-6-api-routes.md` for API contract.

## Theme contract honored
- globals.css industrial dark navy + amber accent: `.bg-engineering-grid`,
  `.bg-dot-pattern`, `.text-amber-accent`, `.section-eyebrow`, `.industrial-card`,
  `.btn-industrial`, `.btn-outline-industrial`, `.divider-amber`, `.scrollbar-thin`,
  `.text-shadow-industrial`. Used throughout.
- `--accent-amber` referenced via `bg-[var(--accent-amber)]` / `text-[var(--accent-amber)]`
  / inline `text-[oklch(0.18_0.02_255)]` for amber-on-dark-foreground legibility.
- NO blue/indigo. NO emoji. Lucide icons only.

## Files created (11 total)

### Layout components (`src/components/layout/`)
- `theme-toggle.tsx` — "use client"; next-themes useTheme; animated Sun/Moon;
  mounted guard for SSR hydration.
- `site-header.tsx` — "use client"; sticky + backdrop-blur; logo + desktop nav
  (usePathname active state with amber underline) + cart button with badge +
  WhatsApp CTA; mobile Sheet (side="left") with nav + cart + whatsapp.
- `site-footer.tsx` — server; bg-primary text-primary-foreground dark navy band;
  4 columns (identity, produk & layanan, kategori, kontak with Lucide icons);
  bottom bar copyright + tagline; mt-auto for sticky-bottom.
- `cart-drawer.tsx` — "use client"; Sheet side="right" controlled by useCart;
  empty state with "Lihat Katalog" CTA; scrollable item list (image/icon fallback,
  name link, type badge, qty stepper, remove); sticky footer (total + customer
  note textarea + name/company inputs + "Kirim Inquiry via WhatsApp" primary
  + "Kosongkan" secondary). Send flow: buildWhatsAppInquiryUrl + window.open
  wa.me + POST /api/public/inquiry + sonner toast + clear cart.

### Public section components (`src/components/public/`)
- `section-heading.tsx` — server; eyebrow (amber dash + .section-eyebrow) +
  title + optional description; align left|center.
- `product-card.tsx` — "use client"; industrial-card; aspect-[4/3] image with
  ProductCategoryGlyph switch fallback (CircleDot/Fan/Cog/Flame/Package);
  featured amber badge + category label; 2-line name/desc + 2 spec chips;
  "Equivalent available" hint; "Tambah ke Inquiry" button (addItem + openCart
  + toast).
- `service-card.tsx` — "use client"; same pattern; ServiceCategoryGlyph switch
  (Wrench/Hammer); "{n} langkah proses" with ListChecks icon; "Tambah ke
  Inquiry" with type="service".
- `hero-section.tsx` — "use client"; min-h-[500px]/[600px]; layered bg (image +
  navy gradient + engineering grid); 2-col desktop; amber-dot badge + h1
  (text-shadow-industrial) + subheadline + 2 CTAs + 4 trust indicators;
  right: framed image + floating spec card + Est. badge; framer-motion
  fade-up/scale entrance; sensible defaults if hero null.
- `cta-band.tsx` — server; full-width /images/cta-bg.png with navy overlay;
  centered eyebrow + H2 (text-shadow-industrial) + subtext + 2 CTAs.
- `empty-state.tsx` — server; circular icon + title + description + optional
  .btn-industrial CTA; defaults to PackageOpen.
- `trust-bar.tsx` — server; border-y bg-card; 5 trust items (CalendarClock,
  CircleDot, Wrench, Cog, Flame); horizontal scroll on mobile, 3-col sm /
  5-col lg grid on desktop.

## Key technical decisions
- Extracted module-scoped `ProductCategoryGlyph`, `ServiceCategoryGlyph`,
  `ItemTypeGlyph` sub-components using switch statements to render concrete
  Lucide icons directly. This avoids the React Compiler ESLint rule
  `react-hooks/static-components` which forbids creating component references
  (e.g. `const Icon = ...; <Icon />`) during render.
- Cart totalQty badge in navbar wrapped in `mounted` state to avoid SSR/CSR
  hydration mismatch (Zustand persist hydrates client-side only).
- Sheet component's built-in close button (X icon, absolute top-4 right-4)
  is used; cart-drawer header adds `pr-12` to leave breathing room.
- SheetTitle + SheetDescription (sr-only) added to satisfy Radix Dialog
  accessibility requirements (avoids console warnings).
- For primary CTAs that need `.btn-industrial` amber variant, used plain
  `<Link className="btn-industrial bg-[var(--accent-amber)] ...">` and
  `<button className="btn-industrial ...">` instead of mixing with shadcn
  Button (which would conflict via tailwind-merge layering).
- shadcn Button used for outline/ghost/default variants (e.g. cart button,
  mobile hamburger, "Kosongkan" secondary in cart drawer, "Tambah ke Inquiry"
  in cards) — no class conflict there.
- Inquiry POST body matches `inquirySchema` exactly: items (with id/type/name/
  slug/qty/image/shortDescription), message, customerName, customerCompany.
  WhatsApp URL built via `buildWhatsAppInquiryUrl` (separate concern).

## Lint / type check results
- `bun run lint` → PASS (0 errors, 0 warnings).
- `bunx tsc --noEmit` → 0 errors in any of the 11 new files. Pre-existing
  errors only in `examples/`, `skills/`, `src/lib/security.ts` — out of scope.

## Key results
- 11 production-ready shared components complete the design system layer.
- Industrial dark navy + amber accent applied consistently via globals.css
  utility classes — no inline color drift.
- Cart drawer implements full B2B inquiry flow: browse → add → review →
  WhatsApp deep link + server log → toast + clear.
- Accessibility: aria-label/aria-current/aria-hidden/sr-only, SheetTitle/
  SheetDescription for Radix Dialog, semantic nav/main/footer/header.
- Responsive: 375px / 768px / 1280px / 1440px all considered (mobile hamburger,
  horizontal-scroll trust bar, stacked → grid layouts, full-width cart on
  mobile, 2-col name/company inputs on sm+).
- Next agent: wire these into `src/app/(public)/layout.tsx`
  (`min-h-screen flex flex-col` + `<SiteHeader />` + `<main>{children}</main>`
  + `<SiteFooter />` with `mt-auto` + `<CartDrawer />`) and start building
  page routes (/, /products, /services, /about, /contact).
