import { prisma, Domain } from "@operatoros/database";

export class AdminService {
  async resetDemo() {
    console.log("[admin-service] Resetting demo environment...");
    
    // Delete in order of dependency (children first)
    await prisma.auditEvent.deleteMany();
    await prisma.exception.deleteMany();
    await prisma.approval.deleteMany();
    await prisma.task.deleteMany();
    await prisma.workItem.deleteMany();
    await prisma.invoice.deleteMany();

    console.log("[admin-service] Demo environment reset successfully.");
    return { status: "reset_complete" };
  }

  async seedDemo() {
    console.log("[admin-service] Seeding demo environment...");
    
    // We already have the logic in seed-demo.ts, but we keep it here to avoid duplication
    // 1. Recovered Case ($1,250.00)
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

    console.log("[admin-service] Demo environment seeded successfully.");
    return { status: "seed_complete" };
  }
}

export const adminService = new AdminService();
