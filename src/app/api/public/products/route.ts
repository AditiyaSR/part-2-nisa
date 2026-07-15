import { NextRequest } from "next/server";
import { db, ok, handleError, parseSpecs } from "@/lib/api-helpers";
import type { Product } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const featuredParam = searchParams.get("featured");
    const search = searchParams.get("search")?.trim();
    const activeParam = searchParams.get("active");
    // Default active=true unless explicitly "false"
    const active = activeParam === "false" ? undefined : true;

    const where: Record<string, unknown> = {};
    if (active !== undefined) where.active = active;

    if (category) {
      where.category = { slug: category };
    }

    if (featuredParam === "true") {
      where.featured = true;
    } else if (featuredParam === "false") {
      where.featured = false;
    }

    if (search && search.length > 0) {
      where.OR = [
        { name: { contains: search } },
        { shortDescription: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const rows = await db.product.findMany({
      where,
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Product[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      shortDescription: row.shortDescription,
      description: row.description,
      image: row.image,
      categoryId: row.categoryId,
      category: row.category
        ? {
            id: row.category.id,
            name: row.category.name,
            slug: row.category.slug,
            description: row.category.description,
            type: row.category.type as "product" | "service",
            icon: row.category.icon,
            order: row.category.order,
            active: row.category.active,
          }
        : null,
      featured: row.featured,
      active: row.active,
      order: row.order,
      specs: parseSpecs(row.specs),
      images: row.images ? (JSON.parse(row.images) as string[]) : null,
      brandEquivalent: row.brandEquivalent,
    }));

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
