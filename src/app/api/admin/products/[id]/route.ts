import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
  notFound,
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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const row = await db.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!row) return notFound("Produk tidak ditemukan");

    return ok(mapProduct(row as unknown as ProductWithCategory));
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) return notFound("Produk tidak ditemukan");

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

    const updated = await db.product.update({
      where: { id },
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

    return ok(mapProduct(updated as unknown as ProductWithCategory));
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) return notFound("Produk tidak ditemukan");

    // Hard delete
    await db.product.delete({ where: { id } });

    // Log activity
    await logActivity({
      adminId: admin.id,
      adminName: admin.name,
      action: "delete_product",
      entity: "product",
      entityId: id,
      details: { name: existing.name, slug: existing.slug },
    });

    return ok({ success: true });
  } catch (e) {
    return handleError(e);
  }
}
