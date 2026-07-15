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
import { industryServedSchema } from "@/lib/validators";
import type { IndustryServed } from "@/types";

function mapIndustry(row: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  order: number;
  active: boolean;
}): IndustryServed {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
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

    const row = await db.industryServed.findUnique({ where: { id } });
    if (!row) return notFound("Industri tidak ditemukan");

    return ok(mapIndustry(row));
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

    const existing = await db.industryServed.findUnique({ where: { id } });
    if (!existing) return notFound("Industri tidak ditemukan");

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = industryServedSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { name, slug, description, icon, order, active } = parsed.data;

    const updated = await db.industryServed.update({
      where: { id },
      data: {
        name,
        slug,
        description: description ?? null,
        icon: icon ?? null,
        order,
        active,
      },
    });

    return ok(mapIndustry(updated));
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

    const existing = await db.industryServed.findUnique({ where: { id } });
    if (!existing) return notFound("Industri tidak ditemukan");

    await db.industryServed.delete({ where: { id } });

    return ok({ success: true });
  } catch (e) {
    return handleError(e);
  }
}
