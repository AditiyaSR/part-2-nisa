import { db } from "@/lib/db";
import { ServiceForm } from "@/components/admin/service-form";
import type { Category } from "@/types";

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

export default async function NewServicePage() {
  const categoryRows = await db.category.findMany({
    where: { type: "service", active: true },
    orderBy: [{ order: "asc" }, { name: "asc" }],
  });
  const categories = categoryRows.map(mapCategory);
  return <ServiceForm categories={categories} />;
}
