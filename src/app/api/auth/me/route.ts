import { ok, handleError } from "@/lib/api-helpers";
import { getCurrentAdmin } from "@/lib/auth";
import type { AdminUserPublic } from "@/types";

export async function GET() {
  try {
    const admin = await getCurrentAdmin();

    if (!admin) {
      return ok(null);
    }

    const data: AdminUserPublic = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    return ok(data);
  } catch (e) {
    return handleError(e);
  }
}
