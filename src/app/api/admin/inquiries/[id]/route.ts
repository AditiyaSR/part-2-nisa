import { NextRequest } from "next/server";
import {
  db,
  ok,
  unauthorized,
  notFound,
  handleError,
  requireAdmin,
} from "@/lib/api-helpers";
import type { CartItem } from "@/types";

/**
 * GET /api/admin/inquiries/[id]
 * Return a single inquiry by id with items JSON parsed into CartItem[].
 * 404 when not found.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const row = await db.inquiryLog.findUnique({ where: { id } });
    if (!row) return notFound("Inquiry tidak ditemukan");

    return ok({
      id: row.id,
      items: parseItems(row.items),
      message: row.message,
      channel: row.channel,
      createdAt: row.createdAt,
    });
  } catch (e) {
    return handleError(e);
  }
}

/**
 * DELETE /api/admin/inquiries/[id]
 * Hard delete the inquiry log. Returns { ok: true } on success.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const { id } = await params;

    const existing = await db.inquiryLog.findUnique({ where: { id } });
    if (!existing) return notFound("Inquiry tidak ditemukan");

    await db.inquiryLog.delete({ where: { id } });

    return ok({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

/**
 * Safely parse the `items` JSON string stored on InquiryLog.
 * Returns an empty array on invalid JSON or non-array payload.
 */
function parseItems(raw: string): CartItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as CartItem[];
    return [];
  } catch {
    return [];
  }
}
