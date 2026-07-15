import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
  handleZodError,
  handleError,
  requireAdmin,
  parseSpecs,
} from "@/lib/api-helpers";
import { productSchema } from "@/lib/validators";
import { logActivity } from "@/lib/activity-log";
import type { Product, Category } from "@/types";

type ProductWithCategory = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  image: string | null;
  categoryId: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    type: string;
    icon: string | null;
    order: number;
    active: boolean;
  } | null;
  featured: boolean;
  active: boolean;
  order: number;
  specs: string | null;
  images: string | null;
  brandEquivalent: string | null;
};

function mapProduct(row: ProductWithCategory): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription,
    description: row.description,
    image: row.image,
    categoryId: row.categoryId,
    category: row.category
      ? ({
          id: row.category.id,
          name: row.category.name,
          slug: row.category.slug,
          description: row.category.description,
          type: row.category.type as "product" | "service",
          icon: row.category.icon,
          order: row.category.order,
          active: row.category.active,
        } satisfies Category)
      : null,
    featured: row.featured,
    active: row.active,
    order: row.order,
    specs: parseSpecs(row.specs),
    images: row.images ? (JSON.parse(row.images) as string[]) : null,
    brandEquivalent: row.brandEquivalent,
  };
}

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const rows = await db.product.findMany({
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Product[] = rows.map((row) => mapProduct(row as unknown as ProductWithCategory));
    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const {
      name,
      slug,
      shortDescription,
      description,
      image,
      categoryId,
      featured,
      active,
      order,
      brandEquivalent,
      specs,
      images,
    } = parsed.data;

    const created = await db.product.create({
      data: {
        name,
        slug,
        shortDescription: shortDescription ?? null,
        description: description ?? null,
        image: image ? image : null,
        categoryId: categoryId ? categoryId : null,
        featured,
        active,
        order,
        brandEquivalent: brandEquivalent ?? null,
        specs: specs && specs.length > 0 ? JSON.stringify(specs) : null,
        images: images && images.length > 0 ? JSON.stringify(images) : null,
      },
      include: { category: true },
    });

    // Log activity
    await logActivity({
      adminId: admin.id,
      adminName: admin.name,
      action: "create_product",
      entity: "product",
      entityId: created.id,
      details: { name: created.name, slug: created.slug },
    });

    return ok(mapProduct(created as unknown as ProductWithCategory), 201);
  } catch (e) {
    return handleError(e);
  }
}
