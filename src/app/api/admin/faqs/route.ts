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
import { faqSchema } from "@/lib/validators";
import type { Faq } from "@/types";

function mapFaq(row: {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  active: boolean;
}): Faq {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    category: row.category,
    order: row.order,
    active: row.active,
  };
}

/**
 * Admin FAQ list — returns ALL FAQs (including inactive).
 */
export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const rows = await db.faq.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });

    const data: Faq[] = rows.map((row) => mapFaq(row));
    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}

/**
 * Create new FAQ.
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

    const parsed = faqSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { question, answer, category, order, active } = parsed.data;

    const created = await db.faq.create({
      data: {
        question,
        answer,
        category,
        order,
        active,
      },
    });

    return ok(mapFaq(created), 201);
  } catch (e) {
    return handleError(e);
  }
}
