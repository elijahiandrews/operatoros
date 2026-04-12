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
    amountAtRisk?: number;
    nextActionAt?: Date;
  }) {
    if (data.caseId) {
      const parentCase = await prisma.case.findUnique({ where: { id: data.caseId } });
      if (!parentCase) {
        throw new Error(`Case with id ${data.caseId} not found`);
      }
    }

    return prisma.$transaction(async (tx) => {
      const item = await tx.workItem.create({
        data: {
          domain: data.domain,
          workflowType: data.workflowType,
          sourceSystem: data.sourceSystem,
          sourceReferenceId: data.sourceReferenceId ?? null,
          caseId: data.caseId ?? null,
          intakePayload: data.intakePayload ?? {},
          amountAtRisk: data.amountAtRisk ?? 0,
          nextActionAt: data.nextActionAt ?? null,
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

  /** Returns all AR Overdue Recovery work items for the dashboard. */
  async getActiveArItems() {
    const items = await prisma.workItem.findMany({
      where: {
        domain: "ACCOUNTS_RECEIVABLE",
        workflowType: "AR_OVERDUE_RECOVERY",
      },
      orderBy: { createdAt: "desc" },
    });
    return items.map((item) => {
      const i = item as any;
      return {
        id: item.id,
        status: item.status,
        nextActionAt: item.nextActionAt,
        retryCount: item.retryCount,
        amountAtRisk: i.amountAtRisk as number,
        outcome: i.outcome as string | null,
        createdAt: item.createdAt,
        intakePayload: item.intakePayload,
        executionResult: item.executionResult,
      };
    });
  }
}

export const workItemsService = new WorkItemsService();
