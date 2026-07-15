import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
  notFound,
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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const row = await db.faq.findUnique({ where: { id } });
    if (!row) return notFound("FAQ tidak ditemukan");

    return ok(mapFaq(row));
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const existing = await db.faq.findUnique({ where: { id } });
    if (!existing) return notFound("FAQ tidak ditemukan");

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = faqSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { question, answer, category, order, active } = parsed.data;

    const updated = await db.faq.update({
      where: { id },
      data: {
        question,
        answer,
        category,
        order,
        active,
      },
    });

    return ok(mapFaq(updated));
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const existing = await db.faq.findUnique({ where: { id } });
    if (!existing) return notFound("FAQ tidak ditemukan");

    await db.faq.delete({ where: { id } });

    return ok({ success: true });
  } catch (e) {
    return handleError(e);
  }
}
