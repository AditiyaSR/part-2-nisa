import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { IndustryForm } from "@/components/admin/industry-form";
import type { IndustryServed } from "@/types";

export const dynamic = "force-dynamic";

export default async function EditIndustryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await db.industryServed.findUnique({ where: { id } });
  if (!row) notFound();

  const industry: IndustryServed = {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    icon: row.icon,
    order: row.order,
    active: row.active,
  };

  return <IndustryForm industry={industry} />;
}
