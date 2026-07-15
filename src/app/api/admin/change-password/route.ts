import { NextRequest } from "next/server";
import {
  db,
  ok,
  err,
  unauthorized,
  handleError,
  requireAdmin,
} from "@/lib/api-helpers";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { z } from "zod";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password lama wajib diisi"),
  newPassword: z.string().min(8, "Password baru minimal 8 karakter"),
});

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

    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      const msg = first
        ? `${first.path.join(".") || "input"}: ${first.message}`
        : "Validasi gagal";
      return err(msg, 400);
    }

    const { currentPassword, newPassword } = parsed.data;

    // Get admin with password hash
    const adminUser = await db.adminUser.findUnique({
      where: { id: admin.id },
    });

    if (!adminUser) {
      return err("Admin tidak ditemukan", 404);
    }

    // Verify current password
    const valid = await verifyPassword(currentPassword, adminUser.passwordHash);
    if (!valid) {
      return err("Password lama salah", 400);
    }

    // Hash and update new password
    const newHash = await hashPassword(newPassword);
    await db.adminUser.update({
      where: { id: admin.id },
      data: { passwordHash: newHash },
    });

    return ok({ success: true });
  } catch (e) {
    return handleError(e);
  }
}
