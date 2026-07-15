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

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const rows = await db.category.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
    });

    const data: Category[] = rows.map((row) => mapCategory(row));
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

    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { name, slug, description, type, icon, order, active } = parsed.data;

    const created = await db.category.create({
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

    return ok(mapCategory(created), 201);
  } catch (e) {
    return handleError(e);
  }
}
