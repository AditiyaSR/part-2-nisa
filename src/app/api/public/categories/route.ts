import { NextRequest } from "next/server";
import { db, ok, handleError } from "@/lib/api-helpers";
import type { Category } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type"); // "product" | "service"

    const where: Record<string, unknown> = { active: true };
    if (type === "product" || type === "service") {
      where.type = type;
    }

    const rows = await db.category.findMany({
      where,
      orderBy: [{ order: "asc" }, { name: "asc" }],
    });

    const data: Category[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      type: row.type as "product" | "service",
      icon: row.icon,
      order: row.order,
      active: row.active,
    }));

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
