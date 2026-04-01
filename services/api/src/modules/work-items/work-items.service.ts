import { prisma, Domain, WorkItemStatus, AuditEventType } from "@operatoros/database";

export class WorkItemsService {
  async listWorkItems(filters: { status?: WorkItemStatus; assignedQueueId?: string } = {}) {
    return prisma.workItem.findMany({
      where: {
        ...(filters.status && { status: filters.status }),
        ...(filters.assignedQueueId && { assignedQueueId: filters.assignedQueueId }),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getWorkItem(id: string) {
    return prisma.workItem.findUnique({
      where: { id },
      include: {
        auditEvents: { orderBy: { occurredAt: 'desc' } },
        tasks: true,
        exceptions: true,
        approvals: true,
      }
    });
  }

  async createWorkItem(data: {
    domain: Domain;
    workflowType: string;
    sourceSystem: string;
    sourceReferenceId?: string;
    caseId?: string;
    intakePayload?: any;
    actorId?: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const item = await tx.workItem.create({
        data: {
          domain: data.domain,
          workflowType: data.workflowType,
          sourceSystem: data.sourceSystem,
          sourceReferenceId: data.sourceReferenceId ?? null,
          caseId: data.caseId ?? null,
          intakePayload: data.intakePayload ?? {},
        } as any,
      });

      await tx.auditEvent.create({
        data: {
          workItemId: item.id,
          type: AuditEventType.WORK_ITEM_CREATED,
          actorId: data.actorId ?? null,
          payload: { sourceSystem: data.sourceSystem, workflowType: data.workflowType },
        } as any,
      });

      return item;
    });
  }

  async updateStatus(id: string, newStatus: WorkItemStatus, actorId?: string) {
    return prisma.$transaction(async (tx) => {
      const item = await tx.workItem.update({
        where: { id },
        data: { status: newStatus },
      });

      await tx.auditEvent.create({
        data: {
          workItemId: id,
          type: AuditEventType.STATUS_CHANGED,
          actorId: actorId ?? null,
          payload: { newStatus },
        } as any,
      });

      return item;
    });
  }
}

export const workItemsService = new WorkItemsService();
