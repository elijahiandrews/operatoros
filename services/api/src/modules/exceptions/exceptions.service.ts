import { prisma, ExceptionType, AuditEventType } from "@operatoros/database";

export class ExceptionsService {
  async listExceptions(filters: { workItemId?: string; ownerQueueId?: string } = {}) {
    return prisma.exception.findMany({
      where: {
        ...(filters.workItemId && { workItemId: filters.workItemId }),
        ...(filters.ownerQueueId && { ownerQueueId: filters.ownerQueueId }),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getException(id: string) {
    return prisma.exception.findUnique({
      where: { id },
    });
  }

  async createException(data: {
    workItemId: string;
    type: ExceptionType;
    machineSummary: string;
    ownerQueueId?: string;
    ownerUserId?: string;
    actorId?: string;
  }) {
    // Invariant: No exception may exist without an owner or owning queue.
    if (!data.ownerQueueId && !data.ownerUserId) {
      throw new Error("Exception must have an ownerUserId or ownerQueueId");
    }

    return prisma.$transaction(async (tx) => {
      const ex = await tx.exception.create({
        data: {
          workItemId: data.workItemId,
          type: data.type,
          machineSummary: data.machineSummary,
          ownerQueueId: data.ownerQueueId ?? null,
          ownerUserId: data.ownerUserId ?? null,
        } as any,
      });

      await tx.auditEvent.create({
        data: {
          workItemId: data.workItemId,
          type: AuditEventType.EXCEPTION_RAISED,
          actorId: data.actorId ?? null,
          payload: { exceptionId: ex.id, exceptionType: data.type },
        } as any,
      });

      return ex;
    });
  }

  async resolveException(id: string, actorId?: string) {
    return prisma.$transaction(async (tx) => {
      const ex = await tx.exception.update({
        where: { id },
        data: { resolvedAt: new Date() },
      });

      await tx.auditEvent.create({
        data: {
          workItemId: ex.workItemId,
          type: AuditEventType.HUMAN_DECISION,
          actorId: actorId ?? null,
          payload: { decision: "EXCEPTION_RESOLVED", exceptionId: ex.id },
        } as any,
      });

      return ex;
    });
  }
}

export const exceptionsService = new ExceptionsService();
