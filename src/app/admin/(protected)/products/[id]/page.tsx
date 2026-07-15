import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { parseSpecs } from "@/lib/api-helpers";
import { ProductForm } from "@/components/admin/product-form";
import type { Category, Product } from "@/types";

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

type ProductRow = {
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
  specs: string | null;
  brandEquivalent: string | null;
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

function mapProduct(row: ProductRow): Product {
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
    specs: parseSpecs(row.specs),
    brandEquivalent: row.brandEquivalent,
  };
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categoryRows] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { category: true },
    }),
    db.category.findMany({
      where: { type: "product" },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
  ]);
  if (!product) notFound();

  const categories = categoryRows.map(mapCategory);
  const safeProduct = mapProduct(product as unknown as ProductRow);

  return <ProductForm product={safeProduct} categories={categories} />;
}
