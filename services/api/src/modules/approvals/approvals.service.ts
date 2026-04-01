import { prisma, ApprovalStatus, AuditEventType } from "@operatoros/database";

export class ApprovalsService {
  async listApprovals(filters: { workItemId?: string; status?: ApprovalStatus } = {}) {
    return prisma.approval.findMany({
      where: {
        ...(filters.workItemId && { workItemId: filters.workItemId }),
        ...(filters.status && { status: filters.status }),
      },
      orderBy: { requestedAt: "desc" },
    });
  }

  async getApproval(id: string) {
    return prisma.approval.findUnique({
      where: { id },
    });
  }

  async createApproval(data: {
    workItemId: string;
    requestedById?: string;
    contextPacket?: any;
  }) {
    // Invariant: No human review request may be sent without context packet.
    if (!data.contextPacket || Object.keys(data.contextPacket).length === 0) {
      throw new Error("Approval request requires a context packet");
    }

    return prisma.$transaction(async (tx) => {
      const approval = await tx.approval.create({
        data: {
          workItemId: data.workItemId,
          requestedById: data.requestedById ?? null,
          contextPacket: data.contextPacket ?? {},
        } as any,
      });

      await tx.auditEvent.create({
        data: {
          workItemId: data.workItemId,
          type: AuditEventType.ACTION_PROPOSED,
          actorId: data.requestedById ?? null,
          payload: { approvalId: approval.id, context: "Approval requested" },
        } as any,
      });

      return approval;
    });
  }

  async decideApproval(id: string, data: {
    status: ApprovalStatus;
    decidedById: string;
    decisionReason?: string;
  }) {
    if (data.status === ApprovalStatus.PENDING) {
      throw new Error("Decision status must be APPROVED or REJECTED");
    }

    return prisma.$transaction(async (tx) => {
      const approval = await tx.approval.update({
        where: { id },
        data: {
          status: data.status,
          decidedById: data.decidedById,
          decidedAt: new Date(),
          decisionReason: data.decisionReason ?? null,
        } as any,
      });

      await tx.auditEvent.create({
        data: {
          workItemId: approval.workItemId,
          type: AuditEventType.HUMAN_DECISION,
          actorId: data.decidedById,
          payload: {
            approvalId: approval.id,
            decision: data.status,
            reason: data.decisionReason,
          },
        },
      });

      return approval;
    });
  }
}

export const approvalsService = new ApprovalsService();
