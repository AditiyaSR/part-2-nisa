import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { CategoryForm } from "@/components/admin/category-form";
import type { Category } from "@/types";

export const dynamic = "force-dynamic";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cat = await db.category.findUnique({ where: { id } });
  if (!cat) notFound();

  const safeCategory: Category = {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    type: cat.type as Category["type"],
    icon: cat.icon,
    order: cat.order,
    active: cat.active,
  };

  return <CategoryForm category={safeCategory} />;
}
