import { NextRequest } from "next/server";
import { db, ok, handleError, parseProcessSteps } from "@/lib/api-helpers";
import type { Service } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const featuredParam = searchParams.get("featured");
    const search = searchParams.get("search")?.trim();
    const activeParam = searchParams.get("active");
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

    const rows = await db.service.findMany({
      where,
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Service[] = rows.map((row) => ({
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
      processSteps: parseProcessSteps(row.processSteps),
    }));

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
