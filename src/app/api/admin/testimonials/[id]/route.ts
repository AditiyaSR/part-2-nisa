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
import { testimonialSchema } from "@/lib/validators";
import type { Testimonial } from "@/types";

function mapTestimonial(row: {
  id: string;
  name: string;
  company: string | null;
  position: string | null;
  content: string;
  rating: number;
  active: boolean;
  order: number;
}): Testimonial {
  return {
    id: row.id,
    name: row.name,
    company: row.company,
    position: row.position,
    content: row.content,
    rating: row.rating,
    active: row.active,
    order: row.order,
  };
}

type RouteContext = { params: Promise<{ id: string }> };

/**
 * Get single testimonial by ID.
 */
export async function GET(_req: NextRequest, ctx: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await ctx.params;
    const row = await db.testimonial.findUnique({ where: { id } });
    if (!row) return notFound("Testimoni tidak ditemukan");

    return ok(mapTestimonial(row));
  } catch (e) {
    return handleError(e);
  }
}

/**
 * Update testimonial by ID.
 */
export async function PUT(req: NextRequest, ctx: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await ctx.params;
    const existing = await db.testimonial.findUnique({ where: { id } });
    if (!existing) return notFound("Testimoni tidak ditemukan");

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = testimonialSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { name, company, position, content, rating, active, order } = parsed.data;

    const updated = await db.testimonial.update({
      where: { id },
      data: { name, company, position, content, rating, active, order },
    });

    return ok(mapTestimonial(updated));
  } catch (e) {
    return handleError(e);
  }
}

/**
 * Delete testimonial by ID.
 */
export async function DELETE(_req: NextRequest, ctx: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await ctx.params;
    const existing = await db.testimonial.findUnique({ where: { id } });
    if (!existing) return notFound("Testimoni tidak ditemukan");

    await db.testimonial.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (e) {
    return handleError(e);
  }
}
