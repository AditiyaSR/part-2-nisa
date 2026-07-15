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
  parseProcessSteps,
} from "@/lib/api-helpers";
import { serviceSchema } from "@/lib/validators";
import type { Service, Category } from "@/types";

type ServiceWithCategory = {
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
  processSteps: string | null;
};

function mapService(row: ServiceWithCategory): Service {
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
    processSteps: parseProcessSteps(row.processSteps),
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

    const row = await db.service.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!row) return notFound("Layanan tidak ditemukan");

    return ok(mapService(row as unknown as ServiceWithCategory));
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

    const existing = await db.service.findUnique({ where: { id } });
    if (!existing) return notFound("Layanan tidak ditemukan");

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = serviceSchema.safeParse(body);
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
      processSteps,
    } = parsed.data;

    const updated = await db.service.update({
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
        processSteps:
          processSteps && processSteps.length > 0 ? JSON.stringify(processSteps) : null,
      },
      include: { category: true },
    });

    return ok(mapService(updated as unknown as ServiceWithCategory));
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

    const existing = await db.service.findUnique({ where: { id } });
    if (!existing) return notFound("Layanan tidak ditemukan");

    // Hard delete
    await db.service.delete({ where: { id } });

    return ok({ success: true });
  } catch (e) {
    return handleError(e);
  }
}
