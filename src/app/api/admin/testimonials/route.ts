import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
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

/**
 * Admin testimonial list — returns ALL testimonials (including inactive).
 */
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const rows = await db.testimonial.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Testimonial[] = rows.map(mapTestimonial);
    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}

/**
 * Create new testimonial.
 */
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

    const parsed = testimonialSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { name, company, position, content, rating, active, order } = parsed.data;

    const created = await db.testimonial.create({
      data: {
        name,
        company,
        position,
        content,
        rating,
        active,
        order,
      },
    });

    return ok(mapTestimonial(created), 201);
  } catch (e) {
    return handleError(e);
  }
}
