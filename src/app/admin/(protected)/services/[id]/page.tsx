import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { parseProcessSteps } from "@/lib/api-helpers";
import { ServiceForm } from "@/components/admin/service-form";
import type { Category, Service } from "@/types";

export const dynamic = "force-dynamic";

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  type: string;
  icon: string | null;
  order: number;
  active: boolean;
};

type ServiceRow = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  image: string | null;
  categoryId: string | null;
  category: CategoryRow | null;
  featured: boolean;
  active: boolean;
  order: number;
  processSteps: string | null;
};

function mapCategory(c: CategoryRow): Category {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    type: c.type as Category["type"],
    icon: c.icon,
    order: c.order,
    active: c.active,
  };
}

function mapService(row: ServiceRow): Service {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription,
    description: row.description,
    image: row.image,
    categoryId: row.categoryId,
    category: row.category ? mapCategory(row.category) : null,
    featured: row.featured,
    active: row.active,
    order: row.order,
    processSteps: parseProcessSteps(row.processSteps),
  };
}

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [service, categoryRows] = await Promise.all([
    db.service.findUnique({
      where: { id },
      include: { category: true },
    }),
    db.category.findMany({
      where: { type: "service" },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
  ]);
  if (!service) notFound();

  const categories = categoryRows.map(mapCategory);
  const safeService = mapService(service as unknown as ServiceRow);

  return <ServiceForm service={safeService} categories={categories} />;
}
