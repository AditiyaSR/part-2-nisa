import { db, ok, handleError } from "@/lib/api-helpers";
import type { IndustryServed } from "@/types";

/**
 * Public Industries Served list — returns only active industries
 * ordered by `order` asc.
 */
export async function GET() {
  try {
    const rows = await db.industryServed.findMany({
      where: { active: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    });

    const data: IndustryServed[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      icon: row.icon,
      order: row.order,
      active: row.active,
    }));

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
