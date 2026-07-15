import { db, ok, unauthorized, handleError, requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) return unauthorized();

    const logs = await db.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return ok({
      logs: logs.map((log) => ({
        id: log.id,
        adminId: log.adminId,
        adminName: log.adminName,
        action: log.action,
        entity: log.entity,
        entityId: log.entityId,
        details: log.details,
        createdAt: log.createdAt.toISOString(),
      })),
    });
  } catch (e) {
    return handleError(e);
  }
}
