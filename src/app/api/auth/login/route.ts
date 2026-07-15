import { NextRequest } from "next/server";
import { db, ok, err, handleZodError, handleError } from "@/lib/api-helpers";
import { loginSchema, type LoginInput } from "@/lib/validators";
import { verifyPassword, createSession, setSessionCookie } from "@/lib/auth";
import { logActivity } from "@/lib/activity-log";

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return err("Body request tidak valid (bukan JSON)", 400);
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return handleZodError(parsed.error);

    const { email, password } = parsed.data as LoginInput;

    const admin = await db.adminUser.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!admin) {
      return err("Email atau password salah", 401);
    }

    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      return err("Email atau password salah", 401);
    }

    const token = await createSession(admin.id);

    // Log the login activity
    await logActivity({
      adminId: admin.id,
      adminName: admin.name,
      action: "login",
    });

    const res = ok({
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });

    res.headers.set("Set-Cookie", setSessionCookie(token));

    return res;
  } catch (e) {
    return handleError(e);
  }
}
