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
} from "@/lib/api-helpers";
import { categorySchema } from "@/lib/validators";
import type { Category } from "@/types";

function mapCategory(row: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  type: string;
  icon: string | null;
  order: number;
  active: boolean;
}): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    type: row.type as "product" | "service",
    icon: row.icon,
    order: row.order,
    active: row.active,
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

    const row = await db.category.findUnique({ where: { id } });
    if (!row) return notFound("Kategori tidak ditemukan");

    return ok(mapCategory(row));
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

    const existing = await db.category.findUnique({ where: { id } });
    if (!existing) return notFound("Kategori tidak ditemukan");

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { name, slug, description, type, icon, order, active } = parsed.data;

    const updated = await db.category.update({
      where: { id },
      data: {
        name,
        slug,
        description: description ?? null,
        type,
        icon: icon ?? null,
        order,
        active,
      },
    });

    return ok(mapCategory(updated));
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

    const existing = await db.category.findUnique({ where: { id } });
    if (!existing) return notFound("Kategori tidak ditemukan");

    // Hard delete — products/services referencing it will be SetNull due to schema relation
    await db.category.delete({ where: { id } });

    return ok({ success: true });
  } catch (e) {
    return handleError(e);
  }
}
