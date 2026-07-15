import { db, ok, handleError } from "@/lib/api-helpers";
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
 * GET /api/public/testimonials
 * Returns active testimonials ordered by order asc.
 */
export async function GET() {
  try {
    const rows = await db.testimonial.findMany({
      where: { active: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Testimonial[] = rows.map(mapTestimonial);
    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
