/**
 * AR Detection Service
 *
 * Owns the in-memory mock invoice table and the logic to scan for overdue
 * invoices. Real implementation would query an ERP integration instead.
 *
 * Deduplication: uses WorkItem.intakeIdempotencyKey = "ar-invoice-<invoiceId>"
 * so running the scanner repeatedly never creates duplicate WorkItems.
 */

import { prisma } from "@operatoros/database";

// ── Detection logic ───────────────────────────────────────────────────────────

const OVERDUE_THRESHOLD_DAYS = 14;

/**
 * Queries the database for invoices that are UNPAID and overdue.
 */
export async function getOverdueInvoices() {
  const now = new Date();
  const cutoff = new Date(
    now.getTime() - OVERDUE_THRESHOLD_DAYS * 24 * 60 * 60 * 1000
  );

  return prisma.invoice.findMany({
    where: {
      status: "UNPAID",
      dueDate: { lt: cutoff },
      amountCents: { gt: 0 },
    },
  });
}

export class ArDetectionService {
  /**
   * Scans for overdue invoices in the database and creates WorkItems for any not already tracked.
   * Returns the newly created WorkItems.
   */
  async createWorkItemsForOverdue() {
    const overdue = await getOverdueInvoices();
    const created = [];
    const now = new Date();

    for (const invoice of overdue) {
      const idempotencyKey = `ar-invoice-${invoice.invoiceId}`;

      // Skip if already tracked
      const existing = await prisma.workItem.findUnique({
        where: { intakeIdempotencyKey: idempotencyKey },
        select: { id: true },
      });
      if (existing) continue;

      const daysOverdue = Math.floor(
        (now.getTime() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      const item = await prisma.$transaction(async (tx) => {
        const workItem = await tx.workItem.create({
          data: {
            domain: "ACCOUNTS_RECEIVABLE",
            workflowType: "AR_OVERDUE_RECOVERY",
            sourceSystem: "ar-detection",
            sourceReferenceId: invoice.invoiceId,
            intakeIdempotencyKey: idempotencyKey,
            nextActionAt: new Date(),
            amountAtRisk: invoice.amountCents,
            intakePayload: {
              invoiceData: {
                id: invoice.invoiceId,
                customerName: invoice.customerName,
                customerEmail: invoice.customerEmail,
                amountCents: invoice.amountCents,
                dueDate: invoice.dueDate.toISOString(),
                daysOverdue,
                status: invoice.status,
              },
            },
          } as any,
        });

        await tx.auditEvent.create({
          data: {
            workItemId: workItem.id,
            type: "WORK_ITEM_CREATED",
            actorType: "system",
            payload: {
              invoiceId: invoice.invoiceId,
              customerName: invoice.customerName,
              amountCents: invoice.amountCents,
              daysOverdue,
              source: "ar-detection-scanner",
            },
          } as any,
        });

        return workItem;
      });

      console.log(
        `[ar-detection] Created WorkItem ${item.id} for invoice ${invoice.invoiceId}` +
          ` — ${invoice.customerName} — $${(invoice.amountCents / 100).toFixed(2)} — ${daysOverdue}d overdue`
      );
      created.push(item);
    }

    return created;
  }
}

export const arDetectionService = new ArDetectionService();
