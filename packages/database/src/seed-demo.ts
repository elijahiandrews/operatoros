import { PrismaClient, Domain } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Demo Dataset...");

  // 1. RecoveredCase ($1,250.00)
  const inv1 = await prisma.invoice.create({
    data: {
      invoiceId: "DEMO-INV-001",
      customerName: "Acme Recovered",
      customerEmail: "acme@example.com",
      amountCents: 125000,
      dueDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
      status: "PAID",
    } as any,
  });

  await prisma.workItem.create({
    data: {
      domain: Domain.ACCOUNTS_RECEIVABLE,
      workflowType: "AR_OVERDUE_RECOVERY",
      sourceSystem: "demo-seed",
      sourceReferenceId: inv1.invoiceId,
      intakeIdempotencyKey: `ar-invoice-${inv1.invoiceId}`,
      status: "COMPLETED",
      outcome: "RECOVERED",
      amountAtRisk: 125000,
      intakePayload: { invoiceData: { id: inv1.invoiceId } },
      executionResult: [{ activity: "checkPaymentStatus", isPaid: true, status: "PAID", loggedAt: new Date().toISOString() }],
      completedAt: new Date(),
    } as any,
  });

  // 2. Active Case ($2,500.00)
  const inv2 = await prisma.invoice.create({
    data: {
      invoiceId: "DEMO-INV-002",
      customerName: "Globex Active",
      customerEmail: "globex@example.com",
      amountCents: 250000,
      dueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      status: "UNPAID",
    } as any,
  });

  // Note: We seed as RECEIVED so the real worker picks it up
  await prisma.workItem.create({
    data: {
      domain: Domain.ACCOUNTS_RECEIVABLE,
      workflowType: "AR_OVERDUE_RECOVERY",
      sourceSystem: "demo-seed",
      sourceReferenceId: inv2.invoiceId,
      intakeIdempotencyKey: `ar-invoice-${inv2.invoiceId}`,
      status: "RECEIVED",
      amountAtRisk: 250000,
      intakePayload: { 
        invoiceData: { 
          id: inv2.invoiceId,
          status: "UNPAID",
          dueDate: inv2.dueDate,
          amountCents: 250000,
          daysOverdue: 15,
          customerName: "Globex Active",
          customerEmail: "globex@example.com"
        } 
      },
      executionResult: [],
    } as any,
  });

  // 3. Escalated Case ($3,750.00)
  const inv3 = await prisma.invoice.create({
    data: {
      invoiceId: "DEMO-INV-003",
      customerName: "Initech Escalated",
      customerEmail: "initech@example.com",
      amountCents: 375000,
      dueDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
      status: "UNPAID",
    } as any,
  });

  await prisma.workItem.create({
    data: {
      domain: Domain.ACCOUNTS_RECEIVABLE,
      workflowType: "AR_OVERDUE_RECOVERY",
      sourceSystem: "demo-seed",
      sourceReferenceId: inv3.invoiceId,
      intakeIdempotencyKey: `ar-invoice-${inv3.invoiceId}`,
      status: "EXCEPTION",
      amountAtRisk: 375000,
      intakePayload: { invoiceData: { id: inv3.invoiceId } },
      executionResult: [
        { activity: "sendReminderEmail", status: "MOCK_SENT", loggedAt: new Date(Date.now() - 100000).toISOString() },
        { activity: "createArException", status: "ESCALATED", loggedAt: new Date().toISOString() }
      ],
      retryCount: 3,
    } as any,
  });

  console.log("Demo dataset seeded: [DEMO-INV-001 (Recovered), DEMO-INV-002 (Active), DEMO-INV-003 (Escalated)]");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
