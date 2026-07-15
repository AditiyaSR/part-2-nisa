# Task 5-6 — full-stack-developer (API routes)

## Task
Build all public + admin + auth API routes for CV. DUTA ENGINEERING B2B site (Next.js 16 App Router + TypeScript + Prisma SQLite).

## Previous agent context
- Task 1-3 (main) already set up: prisma schema, seed data (15 produk, 6 service, 6 kategori, admin user, singletons), src/lib/{auth,validators,api-helpers,whatsapp,security,db}.ts, src/types/index.ts, src/config/site.ts, src/stores/cart.ts.
- Admin credentials: `admin@dutaengineering.local` / `admin12345`.
- Read `worklog.md` for full history.

## Files created (22 total)

### Public (9)
- `src/app/api/public/products/route.ts` — GET list (filter category/featured/search/active)
- `src/app/api/public/products/[slug]/route.ts` — GET single by slug
- `src/app/api/public/services/route.ts` — GET list (parseProcessSteps)
- `src/app/api/public/services/[slug]/route.ts` — GET single by slug
- `src/app/api/public/categories/route.ts` — GET list (filter type)
- `src/app/api/public/company-profile/route.ts` — GET singleton
- `src/app/api/public/hero/route.ts` — GET singleton
- `src/app/api/public/site-settings/route.ts` — GET singleton
- `src/app/api/public/inquiry/route.ts` — POST (inquirySchema → InquiryLog)

### Auth (3)
- `src/app/api/auth/login/route.ts` — POST (login + Set-Cookie)
- `src/app/api/auth/logout/route.ts` — POST (destroy + clear cookie)
- `src/app/api/auth/me/route.ts` — GET (current admin or null)

### Admin (10)
- `src/app/api/admin/stats/route.ts` — GET counts + 5 recent InquiryLog
- `src/app/api/admin/products/route.ts` — GET list + POST create
- `src/app/api/admin/products/[id]/route.ts` — GET + PUT + DELETE
- `src/app/api/admin/services/route.ts` — GET list + POST create
- `src/app/api/admin/services/[id]/route.ts` — GET + PUT + DELETE
- `src/app/api/admin/categories/route.ts` — GET list + POST create
- `src/app/api/admin/categories/[id]/route.ts` — GET + PUT + DELETE
- `src/app/api/admin/company-profile/route.ts` — GET + PUT (upsert singleton)
- `src/app/api/admin/hero/route.ts` — GET + PUT (upsert singleton)
- `src/app/api/admin/site-settings/route.ts` — GET + PUT (upsert singleton)

## Contracts honored
- `import { db } from "@/lib/api-helpers"` (never instantiate PrismaClient directly)
- Helpers used: `ok`, `err`, `unauthorized`, `notFound`, `handleError`, `handleZodError`, `requireAdmin`, `parseSpecs`, `parseProcessSteps`
- Every admin route begins with `const admin = await requireAdmin(); if (!admin) return unauthorized();`
- Next.js 16 async params: `{ params }: { params: Promise<{ id: string }> }` + `const { id } = await params;`
- POST/PUT body parsed with `await req.json()` inside try/catch
- Zod validation via `schema.safeParse(body)` + `handleZodError` on failure
- specs/processSteps: `JSON.stringify` on save, `parseSpecs`/`parseProcessSteps` on read
- All errors wrapped in `handleError(e)` — no stack-trace leaks

## Lint / type check results
- `bun run lint` → PASS (0 errors, 0 warnings)
- `bunx tsc --noEmit` → 0 errors in any API route file (pre-existing errors only in `examples/`, `skills/`, `src/lib/security.ts` — not this task's scope)

## End-to-end smoke tests (curl against dev server :3000)
- Public list/single/singleton endpoints → 200 with seeded data
- 404 for missing product slug → correct
- POST /api/public/inquiry (valid) → 201 {id}; (empty cart) → 400 with Zod message
- POST /api/auth/login → 200 + Set-Cookie; wrong creds → 401
- GET /api/auth/me with cookie → admin data; without → null
- GET /api/admin/stats (no auth) → 401; (with auth) → 200 with counts + recent inquiries
- Category CRUD full cycle: POST → 201, GET → 200, PUT → 200, DELETE → 200, GET-after-delete → 404
- POST /api/auth/logout → 200; me-after-logout → null

## Key results
- 22 production-ready API route files complete the backend layer for the B2B site
- Auth flow cookie-based + httpOnly works end-to-end (login → me → admin endpoint → logout)
- All admin routes properly guarded with `requireAdmin()`
- Singletons (CompanyProfile/HeroSection/SiteSettings) gracefully return null if not seeded; PUT upserts with id="singleton"
- Ready for the next agent (frontend) to consume `/api/public/*` (no auth) and `/api/admin/*` (cookie auth)
