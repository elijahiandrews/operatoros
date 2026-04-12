/**
 * GET /metrics/recovery
 *
 * Returns aggregate stats for the AR Overdue Recovery workflow.
 */

import { FastifyPluginAsync } from "fastify";
import { prisma } from "@operatoros/database";

export const metricsRoutes: FastifyPluginAsync = async (server) => {
  server.get("/recovery", async () => {
    const items = await prisma.workItem.findMany({
      where: {
        domain: "ACCOUNTS_RECEIVABLE",
        workflowType: "AR_OVERDUE_RECOVERY",
      },
    });
    const allItems = (items as unknown) as Array<{
      id: string;
      status: string;
      amountAtRisk: number;
      outcome: string | null;
      intakePayload?: any;
      completedAt?: Date;
    }>;

    // Explicit Status Sets
    const activeStatuses = [
      "RECEIVED", "NORMALIZED", "CLASSIFIED", "ENRICHED", "PLANNED",
      "EXECUTING", "WAITING", "BLOCKED", "HUMAN_REVIEW", "APPROVED", "REJECTED"
    ];

    const currentAtRiskItems = allItems.filter((i) => activeStatuses.includes(i.status));
    const recoveredItems = allItems.filter((i) => i.outcome === "RECOVERED");
    const escalatedItems = allItems.filter((i) => i.status === "EXCEPTION");
    const failedItems = allItems.filter((i) => i.outcome === "FAILED");

    const currentAtRisk = currentAtRiskItems.reduce((s, i) => s + i.amountAtRisk, 0);
    const totalRecovered = recoveredItems.reduce((s, i) => s + i.amountAtRisk, 0);
    const totalEscalated = escalatedItems.reduce((s, i) => s + i.amountAtRisk, 0);
    const totalFailed = failedItems.reduce((s, i) => s + i.amountAtRisk, 0);
    const totalProcessed = allItems.reduce((s, i) => s + i.amountAtRisk, 0);

    // ROI Calculations
    const activeWithPayload = currentAtRiskItems.filter(i => i.intakePayload?.invoiceData?.daysOverdue !== undefined);
    const avgDaysOverdue = activeWithPayload.length > 0 
      ? activeWithPayload.reduce((s, i) => s + i.intakePayload.invoiceData.daysOverdue, 0) / activeWithPayload.length
      : 0;

    const oldestItem = activeWithPayload.reduce((prev, curr) => 
      (curr.intakePayload.invoiceData.daysOverdue > (prev?.intakePayload?.invoiceData?.daysOverdue ?? 0)) ? curr : prev, null as any);

    const largestRiskItem = currentAtRiskItems.reduce((prev, curr) => 
      (curr.amountAtRisk > (prev?.amountAtRisk ?? 0)) ? curr : prev, null as any);

    const automatedActionsCount = await prisma.auditEvent.count();
    
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recoveredToday = recoveredItems.filter(i => i.completedAt && i.completedAt > oneDayAgo).length;

    const totalCases = allItems.length;
    const automatedClosed = recoveredItems.length + failedItems.length;
    const automationRate = totalCases > 0 ? automatedClosed / totalCases : 0;

    return {
      currentAtRisk,
      currentAtRiskDollars: (currentAtRisk / 100).toFixed(2),
      totalRecovered,
      totalRecoveredDollars: (totalRecovered / 100).toFixed(2),
      totalEscalated,
      totalEscalatedDollars: (totalEscalated / 100).toFixed(2),
      totalFailed,
      totalFailedDollars: (totalFailed / 100).toFixed(2),
      totalProcessed,
      totalProcessedDollars: (totalProcessed / 100).toFixed(2),
      activeCases: currentAtRiskItems.length,
      escalatedCases: escalatedItems.length,
      recoveredCases: recoveredItems.length,
      failedCases: failedItems.length,
      automationRate: parseFloat(automationRate.toFixed(3)),
      // ROI fields
      avgDaysOverdue: Math.round(avgDaysOverdue),
      oldestInvoiceDays: oldestItem?.intakePayload?.invoiceData?.daysOverdue ?? 0,
      oldestInvoiceId: oldestItem?.intakePayload?.invoiceData?.id ?? "None",
      largestRiskDollars: ((largestRiskItem?.amountAtRisk ?? 0) / 100).toFixed(2),
      largestRiskId: largestRiskItem?.intakePayload?.invoiceData?.id ?? "None",
      recoveredToday,
      automatedActionsCount,
      humanInterventionsAvoided: Math.round(recoveredItems.length * 2.5) // Estimate 2.5h per recovery
    };
  });
};
