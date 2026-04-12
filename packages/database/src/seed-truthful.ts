import { PrismaClient, WorkItemStatus, Domain } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Truthful Metrics Dataset...");

  // 1. Recovered Case ($500.00)
  const inv1 = await prisma.invoice.create({
    data: {
      invoiceId: "INV-TRUTH-001",
      customerName: "Recovered Co",
      customerEmail: "recovered@example.com",
      amountCents: 50000,
      dueDate: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
      status: "PAID",
    } as any,
  });

  await prisma.workItem.create({
    data: {
      domain: Domain.ACCOUNTS_RECEIVABLE,
      workflowType: "AR_OVERDUE_RECOVERY",
      sourceSystem: "seed",
      sourceReferenceId: inv1.invoiceId,
      intakeIdempotencyKey: `ar-invoice-${inv1.invoiceId}`,
      status: "COMPLETED",
      outcome: "RECOVERED",
      amountAtRisk: 50000,
      intakePayload: { invoiceData: { id: inv1.invoiceId } },
      executionResult: [
        { activity: "checkPaymentStatus", isPaid: true, status: "PAID", loggedAt: new Date().toISOString() }
      ],
      completedAt: new Date(),
    } as any,
  });

  // 2. Active Case ($1,000.00)
  const inv2 = await prisma.invoice.create({
    data: {
      invoiceId: "INV-TRUTH-002",
      customerName: "Active Inc",
      customerEmail: "active@example.com",
      amountCents: 100000,
      dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      status: "UNPAID",
    } as any,
  });

  await prisma.workItem.create({
    data: {
      domain: Domain.ACCOUNTS_RECEIVABLE,
      workflowType: "AR_OVERDUE_RECOVERY",
      sourceSystem: "seed",
      sourceReferenceId: inv2.invoiceId,
      intakeIdempotencyKey: `ar-invoice-${inv2.invoiceId}`,
      status: "RECEIVED",
      amountAtRisk: 100000,
      intakePayload: { 
        invoiceData: { 
          id: inv2.invoiceId,
          status: "UNPAID",
          dueDate: inv2.dueDate,
          amountCents: 100000,
          daysOverdue: 10,
          customerName: "Active Inc",
          customerEmail: "active@example.com"
        } 
      },
      executionResult: [],
      retryCount: 0,
    } as any,
  });

  // 3. Escalated Case ($1,500.00)
  const inv3 = await prisma.invoice.create({
    data: {
      invoiceId: "INV-TRUTH-003",
      customerName: "Escalated Corp",
      customerEmail: "escalated@example.com",
      amountCents: 150000,
      dueDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      status: "UNPAID",
    } as any,
  });

  await prisma.workItem.create({
    data: {
      domain: Domain.ACCOUNTS_RECEIVABLE,
      workflowType: "AR_OVERDUE_RECOVERY",
      sourceSystem: "seed",
      sourceReferenceId: inv3.invoiceId,
      intakeIdempotencyKey: `ar-invoice-${inv3.invoiceId}`,
      status: "EXCEPTION",
      amountAtRisk: 150000,
      intakePayload: { invoiceData: { id: inv3.invoiceId } },
      executionResult: [
        { activity: "sendReminderEmail", status: "MOCK_SENT", loggedAt: new Date(Date.now() - 100000).toISOString() },
        { activity: "sendReminderEmail", status: "MOCK_SENT", loggedAt: new Date(Date.now() - 50000).toISOString() },
        { activity: "createArException", status: "ESCALATED", loggedAt: new Date().toISOString() }
      ],
      retryCount: 3,
    } as any,
  });

  console.log("Truthful dataset seeded: [INV-TRUTH-001 (Recovered), INV-TRUTH-002 (Active), INV-TRUTH-003 (Escalated)]");
}

main().catch(console.error).finally(() => prisma.$disconnect());
