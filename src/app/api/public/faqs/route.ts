import { db, ok, handleError } from "@/lib/api-helpers";
import type { Faq } from "@/types";

/**
 * Public FAQ list — returns only active FAQs ordered by `order` asc,
 * then by `createdAt` desc (newest first within the same order rank).
 * No admin guard needed.
 */
export async function GET() {
  try {
    const rows = await db.faq.findMany({
      where: { active: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Faq[] = rows.map((row) => ({
      id: row.id,
      question: row.question,
      answer: row.answer,
      category: row.category,
      order: row.order,
      active: row.active,
    }));

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
