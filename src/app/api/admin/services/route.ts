import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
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

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const rows = await db.service.findMany({
      include: { category: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Service[] = rows.map((row) => mapService(row as unknown as ServiceWithCategory));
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

    const created = await db.service.create({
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

    return ok(mapService(created as unknown as ServiceWithCategory), 201);
  } catch (e) {
    return handleError(e);
  }
}
