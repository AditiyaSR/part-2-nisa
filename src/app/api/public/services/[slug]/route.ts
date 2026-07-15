import { NextRequest } from "next/server";
import { db, ok, notFound, handleError, parseProcessSteps } from "@/lib/api-helpers";
import type { Service } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const row = await db.service.findFirst({
      where: { slug, active: true },
      include: { category: true },
    });

    if (!row) return notFound("Layanan tidak ditemukan");

    const data: Service = {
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
    };

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
