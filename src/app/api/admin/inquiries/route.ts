import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
  handleError,
  requireAdmin,
} from "@/lib/api-helpers";
import type { CartItem } from "@/types";

/**
 * GET /api/admin/inquiries
 * List all inquiry logs with pagination + optional search on message field.
 *
 * Query params:
 *  - page   : positive integer (default 1)
 *  - limit  : positive integer (default 20, max 50)
 *  - search : optional — case-insensitive substring match on `message`
 *
 * Response:
 *   { items: InquiryLog[], total, page, limit, totalPages }
 *
 * InquiryLog shape returned (items JSON parsed → CartItem[]):
 *   { id, items: CartItem[], message, channel, createdAt }
 */
export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const url = new URL(req.url);
    const rawPage = url.searchParams.get("page");
    const rawLimit = url.searchParams.get("limit");
    const search = url.searchParams.get("search")?.trim() || "";

    // Validate page
    let page = 1;
    if (rawPage !== null) {
      const n = Number.parseInt(rawPage, 10);
      if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) {
        return err("Parameter `page` harus berupa bilangan bulat positif", 400);
      }
      page = n;
    }

    // Validate limit, clamp to max 50
    let limit = 20;
    if (rawLimit !== null) {
      const n = Number.parseInt(rawLimit, 10);
      if (!Number.isFinite(n) || n < 1 || !Number.isInteger(n)) {
        return err("Parameter `limit` harus berupa bilangan bulat positif", 400);
      }
      limit = Math.min(n, 50);
    }

    const where = search
      ? { message: { contains: search } }
      : {};

    const [rows, total] = await Promise.all([
      db.inquiryLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.inquiryLog.count({ where }),
    ]);

    const items = rows.map((r) => ({
      id: r.id,
      items: parseItems(r.items),
      message: r.message,
      channel: r.channel,
      createdAt: r.createdAt,
    }));

    return ok({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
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
