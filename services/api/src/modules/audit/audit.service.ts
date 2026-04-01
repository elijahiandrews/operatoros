import { prisma, AuditEventType } from "@operatoros/database";

export class AuditService {
  async listEvents(filters: { workItemId?: string; type?: AuditEventType } = {}) {
    return prisma.auditEvent.findMany({
      where: {
        ...(filters.workItemId && { workItemId: filters.workItemId }),
        ...(filters.type && { type: filters.type }),
      },
      orderBy: { occurredAt: "desc" },
    });
  }

  async getEvent(id: string) {
    return prisma.auditEvent.findUnique({
      where: { id },
    });
  }
}

export const auditService = new AuditService();
