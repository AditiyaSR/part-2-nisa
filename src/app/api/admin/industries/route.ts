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

/**
 * Admin Industries list — returns ALL industries (including inactive).
 */
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const rows = await db.industryServed.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
    });

    const data: IndustryServed[] = rows.map((row) => mapIndustry(row));
    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}

/**
 * Create new industry served.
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

    const parsed = industryServedSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { name, slug, description, icon, order, active } = parsed.data;

    const created = await db.industryServed.create({
      data: {
        name,
        slug,
        description: description ?? null,
        icon: icon ?? null,
        order,
        active,
      },
    });

    return ok(mapIndustry(created), 201);
  } catch (e) {
    return handleError(e);
  }
}
