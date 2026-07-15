import { NextRequest } from "next/server";
import { db, ok, notFound, handleError, parseSpecs } from "@/lib/api-helpers";
import type { Product } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const row = await db.product.findFirst({
      where: { slug, active: true },
      include: { category: true },
    });

    if (!row) return notFound("Produk tidak ditemukan");

    const data: Product = {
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
    };

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
