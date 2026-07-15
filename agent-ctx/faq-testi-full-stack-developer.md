# Task ID: faq-testi — FAQ + Industries CMS

**Agent:** full-stack-developer (FAQ + Industries CMS)
**Scope:** Add CMS-driven FAQ and Industries-served sections (public + admin CRUD) to CV. DUTA ENGINEERING B2B site.

## Files Modified

- `prisma/schema.prisma` — appended `Faq` + `IndustryServed` models (with `@@index([active])`, `@unique` slug for industries)
- `src/types/index.ts` — appended `Faq` + `IndustryServed` interfaces
- `src/lib/validators.ts` — appended `faqSchema` + `industryServedSchema` (+ `FaqInput` / `IndustryServedInput` types)
- `src/app/(public)/page.tsx` — extended `Promise.all` from 9 to 11 fetches; added `industryIconMap`; added Industries Served + FAQ sections between Process and Categories showcase
- `src/components/admin/admin-shell.tsx` — added `HelpCircle` + `Factory` imports; added FAQ + Industri to `NAV_ITEMS`; extended breadcrumb `labelMap` with `faqs` and `industries`

## Files Created

### Public components
- `src/components/public/faq-accordion.tsx` — client accordion grouped by category, amber-bordered industrial cards, WhatsApp CTA

### Public API routes
- `src/app/api/public/faqs/route.ts` — GET active FAQs (order asc, createdAt desc)
- `src/app/api/public/industries/route.ts` — GET active industries (order asc, name asc)

### Admin API routes (CRUD, requireAdmin + Zod)
- `src/app/api/admin/faqs/route.ts` — GET all + POST
- `src/app/api/admin/faqs/[id]/route.ts` — GET + PUT + DELETE
- `src/app/api/admin/industries/route.ts` — GET all + POST
- `src/app/api/admin/industries/[id]/route.ts` — GET + PUT + DELETE

### Admin CRUD pages
- `src/app/admin/(protected)/faqs/page.tsx` — list table
- `src/app/admin/(protected)/faqs/new/page.tsx` — new form
- `src/app/admin/(protected)/faqs/[id]/page.tsx` — edit form
- `src/app/admin/(protected)/industries/page.tsx` — list table
- `src/app/admin/(protected)/industries/new/page.tsx` — new form
- `src/app/admin/(protected)/industries/[id]/page.tsx` — edit form

### Admin form components
- `src/components/admin/faq-form.tsx` — question/answer/category/order/active
- `src/components/admin/industry-form.tsx` — name/slug/description/icon/order/active (with slug auto-gen)

### Seed script
- `prisma/seed-faq-industries.ts` — idempotent (upsert by slug for industries; upsert by question+category for FAQs)

## Verification

- `bun run db:push` ✅ — schema synced, Prisma Client v6.19.2 regenerated
- `bun prisma/seed-faq-industries.ts` ✅ — 8 FAQs + 6 industries seeded
- `bun run lint` ✅ — passed cleanly (no errors/warnings)
- Dev server runtime checks (HTTP):
  - GET `/` → 200 (homepage renders with new sections; `Faq` + `IndustryServed` queries executed)
  - GET `/api/public/faqs` → 200 (8 FAQs returned as JSON)
  - GET `/api/public/industries` → 200 (6 industries returned as JSON)
  - GET `/admin/faqs` → 307 (redirect for auth — expected; page compiles cleanly)
  - GET `/admin/faqs/new` → 307 (compiles cleanly)
  - GET `/admin/industries` → 307 (compiles cleanly)
  - GET `/admin/industries/new` → 307 (compiles cleanly)

## Design Notes

- Dark navy + charcoal + white + amber engineering accent (NO blue/indigo, NO emoji)
- Lucide icons only: `HelpCircle` (FAQ nav), `Factory` (Industri nav); industry icons mapped via lookup: Factory, FlaskConical, UtensilsCrossed, Fuel, Zap, FileText
- FAQ accordion uses shadcn Accordion (type="single", collapsible) with category grouping (produk → layanan → inquiry → umum)
- Premium styling: `.industrial-card` hover, `.section-eyebrow`, amber-bordered accordion items, amber-circle icons for industries
- Responsive grid for industries: 2-col mobile, 3-col sm, 6-col lg
- All API routes follow existing patterns (`requireAdmin` guard, Zod `safeParse` + `handleZodError`, `ok`/`err` helpers, Next.js 16 async `params: Promise<{ id: string }>`)
