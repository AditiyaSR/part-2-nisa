import { NextRequest } from "next/server";
import { db, ok, err, handleZodError, handleError } from "@/lib/api-helpers";
import { inquirySchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { items, message } = parsed.data;

    const created = await db.inquiryLog.create({
      data: {
        items: JSON.stringify(items),
        message: message ?? "",
        channel: "whatsapp",
      },
    });

    return ok({ id: created.id }, 201);
  } catch (e) {
    return handleError(e);
  }
}
