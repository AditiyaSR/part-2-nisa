import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import type { Testimonial } from "@/types";

export const dynamic = "force-dynamic";

export default async function EditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await db.testimonial.findUnique({ where: { id } });
  if (!row) notFound();

  const testimonial: Testimonial = {
    id: row.id,
    name: row.name,
    company: row.company,
    position: row.position,
    content: row.content,
    rating: row.rating,
    active: row.active,
    order: row.order,
  };

  return <TestimonialForm testimonial={testimonial} />;
}
