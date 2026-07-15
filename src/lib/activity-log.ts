import { db } from "@/lib/db";

interface LogActivityInput {
  adminId?: string;
  adminName?: string;
  action: string;
  entity?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}

export async function logActivity(input: LogActivityInput) {
  await db.activityLog.create({
    data: {
      adminId: input.adminId,
      adminName: input.adminName,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      details: input.details ? JSON.stringify(input.details) : null,
    },
  });
}
