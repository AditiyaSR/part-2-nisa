# Agent Context — Task 7

## Task: Add new features — JSON-LD, recently viewed, admin charts, testimonials

### Files Created
- `src/stores/recently-viewed.ts` — Zustand store with persist middleware for recently viewed products
- `src/components/public/recently-viewed.tsx` — Horizontal scrollable recently viewed product cards
- `src/components/public/record-product-view.tsx` — Invisible component that records product views on mount
- `src/app/api/admin/stats/chart-data/route.ts` — Admin API for monthly inquiry counts + popular products
- `src/components/admin/inquiry-chart.tsx` — CSS bar chart with trend indicator
- `src/components/admin/popular-products.tsx` — Top 5 most inquired products list
- `prisma/seed-testimonials.ts` — Seed script with 4 Indonesian testimonials
- `src/app/api/public/testimonials/route.ts` — Public API for active testimonials
- `src/components/public/testimonial-card.tsx` — Premium industrial testimonial card
- `src/components/public/testimonials-section.tsx` — Carousel with auto-rotate, prev/next, dots
- `src/components/admin/testimonial-form.tsx` — Admin form with star rating picker
- `src/app/api/admin/testimonials/route.ts` — Admin API (GET all + POST)
- `src/app/api/admin/testimonials/[id]/route.ts` — Admin API (GET + PUT + DELETE)
- `src/app/admin/(protected)/testimonials/page.tsx` — Admin list page
- `src/app/admin/(protected)/testimonials/new/page.tsx` — Admin create page
- `src/app/admin/(protected)/testimonials/[id]/page.tsx` — Admin edit page

### Files Modified
- `src/app/(public)/products/[slug]/page.tsx` — Added JSON-LD + RecordProductView + RecentlyViewed
- `src/app/(public)/services/[slug]/page.tsx` — Added JSON-LD
- `src/app/(public)/page.tsx` — Added JSON-LD + testimonials fetching
- `src/components/public/home-sections.tsx` — Added testimonials section + Testimonial type import
- `src/app/admin/(protected)/page.tsx` — Added InquiryChart + PopularProducts
- `src/components/admin/admin-shell.tsx` — Added Testimoni nav item + breadcrumb label
- `prisma/schema.prisma` — Added Testimonial model
- `src/types/index.ts` — Added Testimonial type
- `src/lib/validators.ts` — Added testimonialSchema + TestimonialInput

### Key Decisions
- JSON-LD uses `<script type="application/ld+json">` with dangerouslySetInnerHTML (standard Next.js pattern)
- Recently viewed uses Zustand + persist to localStorage (matches cart store pattern)
- Admin charts use pure CSS bar chart (no external chart library needed)
- Testimonials carousel uses CSS transform translateX (no external carousel library)
- All data in Indonesian (Bahasa Indonesia)
- Amber accent exclusively — no blue/indigo colors
