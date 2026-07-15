/**
 * Combined search endpoint — returns top products + services matching query.
 * Public (no auth). Used by navbar search autocomplete.
 */
import { NextRequest } from "next/server";
import { db, ok, handleError, parseSpecs, parseProcessSteps } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim();
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "5", 10) || 5, 10);

    if (q.length < 1) {
      return ok({ products: [], services: [], total: 0 });
    }

    const [productRows, serviceRows] = await Promise.all([
      db.product.findMany({
        where: {
          active: true,
          OR: [
            { name: { contains: q } },
            { shortDescription: { contains: q } },
            { description: { contains: q } },
            { brandEquivalent: { contains: q } },
          ],
        },
        include: { category: true },
        orderBy: [{ featured: "desc" }, { order: "asc" }],
        take: limit,
      }),
      db.service.findMany({
        where: {
          active: true,
          OR: [
            { name: { contains: q } },
            { shortDescription: { contains: q } },
            { description: { contains: q } },
          ],
        },
        include: { category: true },
        orderBy: [{ featured: "desc" }, { order: "asc" }],
        take: limit,
      }),
    ]);

    const products = productRows.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      image: p.image,
      featured: p.featured,
      categoryName: p.category?.name ?? null,
      categorySlug: p.category?.slug ?? null,
    }));

    const services = serviceRows.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      shortDescription: s.shortDescription,
      image: s.image,
      featured: s.featured,
      categoryName: s.category?.name ?? null,
      categorySlug: s.category?.slug ?? null,
    }));

    return ok({
      products,
      services,
      total: products.length + services.length,
    });
  } catch (e) {
    return handleError(e);
  }
}
