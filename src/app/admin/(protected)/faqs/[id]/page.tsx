import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { FaqForm } from "@/components/admin/faq-form";
import type { Faq } from "@/types";

export const dynamic = "force-dynamic";

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await db.faq.findUnique({ where: { id } });
  if (!row) notFound();

  const faq: Faq = {
    id: row.id,
    question: row.question,
    answer: row.answer,
    category: row.category,
    order: row.order,
    active: row.active,
  };

  return <FaqForm faq={faq} />;
}
