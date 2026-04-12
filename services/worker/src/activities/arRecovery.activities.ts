/**
 * AR Overdue Recovery — Temporal Activities
 *
 * All activities MUST be idempotent.
 * Activities update WorkItem.executionResult with a log of what happened.
 * Activities run in the normal Node.js environment (no determinism constraints).
 */

import { prisma } from "@operatoros/database";
import { sendArReminderEmail } from "./emailAdapter.js";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ArContext {
  workItemId: string;
  email: string;
  customerName: string;
  amountAtRisk: number; // cents
  daysOverdue: number;
  invoiceId: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function appendExecutionLog(
  workItemId: string,
  entry: Record<string, unknown>
) {
  const item = await prisma.workItem.findUniqueOrThrow({
    where: { id: workItemId },
    select: { executionResult: true },
  });
  const existing = (item.executionResult as unknown as any[]) ?? [];
  await prisma.workItem.update({
    where: { id: workItemId },
    data: {
      executionResult: [...existing, { ...entry, loggedAt: new Date().toISOString() }] as any,
    } as any,
  });
}

async function createAuditEntry(
  workItemId: string,
  type: string,
  payload: Record<string, unknown>
) {
  await prisma.auditEvent.create({
    data: {
      workItemId,
      type,
      actorType: "system",
      payload,
    } as any,
  });
}

// ── Activities ────────────────────────────────────────────────────────────────

/**
 * Step 1-2: Load WorkItem and extract context from intakePayload.
 */
export async function enrichContext(workItemId: string): Promise<ArContext> {
  const item = await prisma.workItem.findUniqueOrThrow({
    where: { id: workItemId },
  });

  const payload = item.intakePayload as any;
  const initialInv = payload?.invoiceData;

  if (!initialInv) throw new Error(`WorkItem ${workItemId} has no invoiceData in intakePayload`);

  // Fetch fresh data from the Invoice table to ensure we have the latest state
  const invoice = await prisma.invoice.findUnique({
    where: { invoiceId: initialInv.id },
  });

  if (!invoice) {
    throw new Error(`Invoice ${initialInv.id} not found in database for WorkItem ${workItemId}`);
  }

  const now = new Date();
  const daysOverdue = Math.floor(
    (now.getTime() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    workItemId,
    email: invoice.customerEmail,
    customerName: invoice.customerName,
    amountAtRisk: invoice.amountCents,
    daysOverdue,
    invoiceId: invoice.invoiceId,
  };
}

/**
 * Step 3 / Step 6: Check whether payment has been received.
 *
 * Mock logic:
 *   - If the original invoice status is PAID → true
 *   - After retryCount >= 1: deterministic mock based on invoiceId hash
 *     → 70% of invoices "pay" after the first reminder
 *   - Otherwise → false (still unpaid)
 */
export async function checkPaymentStatus(workItemId: string): Promise<boolean> {
  const item = await prisma.workItem.findUniqueOrThrow({
    where: { id: workItemId },
    select: { intakePayload: true, retryCount: true },
  });

  const payload = item.intakePayload as any;
  const invoiceId = payload?.invoiceData?.id;

  if (!invoiceId) throw new Error(`No invoiceId found in WorkItem ${workItemId}`);

  // Real DB check
  const invoice = await prisma.invoice.findUnique({
    where: { invoiceId },
    select: { status: true },
  });

  const isPaid = invoice?.status === "PAID";

  await appendExecutionLog(workItemId, {
    activity: "checkPaymentStatus",
    retryCount: item.retryCount,
    status: invoice?.status ?? "UNKNOWN",
    isPaid,
  });

  return isPaid;
}

/**
 * Step 4: Send a reminder email to the customer.
 * Simulated — logs the send event and creates an audit record.
 */
export async function sendReminderEmail(
  workItemId: string,
  email: string,
  amountAtRisk: number,
  daysOverdue: number
): Promise<void> {
  const dollars = (amountAtRisk / 100).toFixed(2);
  
  // Need to grab invoiceId to pass to the adapter
  const item = await prisma.workItem.findUniqueOrThrow({
    where: { id: workItemId },
    select: { intakePayload: true },
  });
  const payload = item.intakePayload as any;
  const invoiceId = payload?.invoiceData?.id ?? "UNKNOWN";

  // Use Email Adapter
  const deliveryResult = await sendArReminderEmail(invoiceId, email, dollars, daysOverdue);

  await appendExecutionLog(workItemId, {
    activity: "sendReminderEmail",
    to: email,
    amountDollars: dollars,
    daysOverdue,
    delivery: deliveryResult,
  });

  await createAuditEntry(workItemId, "ACTION_EXECUTED", {
    action: "SEND_REMINDER_EMAIL",
    to: email,
    amountDollars: dollars,
    daysOverdue,
    delivery: deliveryResult,
  });

  // Update status to EXECUTING on first send
  await prisma.workItem.update({
    where: { id: workItemId },
    data: { status: "EXECUTING" } as any,
  });
}

/**
 * Step 6 (success path): Mark work item as recovered.
 */
export async function markRecovered(workItemId: string): Promise<void> {
  const item = await prisma.workItem.findUniqueOrThrow({
    where: { id: workItemId },
    select: { intakePayload: true },
  });

  const payload = item.intakePayload as any;
  const invoiceId = payload?.invoiceData?.id;

  // Update WorkItem
  await prisma.workItem.update({
    where: { id: workItemId },
    data: {
      status: "COMPLETED",
      outcome: "RECOVERED",
      completedAt: new Date(),
    } as any,
  });

  // Ensure Invoice is marked as PAID in our DB as well
  if (invoiceId) {
    await prisma.invoice.update({
      where: { invoiceId },
      data: { status: "PAID" },
    });
  }

  await createAuditEntry(workItemId, "COMPLETED", {
    outcome: "RECOVERED",
    message: "Payment received — invoice closed.",
  });

  console.log(`[ar-recovery] WorkItem ${workItemId} → RECOVERED`);
}

/**
 * Step 7: Increment retry counter in the database.
 */
export async function incrementRetry(workItemId: string): Promise<void> {
  const item = await prisma.workItem.findUniqueOrThrow({
    where: { id: workItemId },
    select: { retryCount: true },
  });

  const newCount = item.retryCount + 1;

  await prisma.workItem.update({
    where: { id: workItemId },
    data: {
      retryCount: newCount,
      status: "WAITING",
    } as any,
  });

  await createAuditEntry(workItemId, "RETRY_ATTEMPTED", {
    retryCount: newCount,
    message: `Retry ${newCount} scheduled — awaiting next reminder cycle.`,
  });

  console.log(`[ar-recovery] WorkItem ${workItemId} → retry ${newCount}`);
}

/**
 * Step 8: Escalate — create an Exception record and assign to AR_FOLLOWUP queue.
 */
export async function createArException(workItemId: string): Promise<void> {
  // Find or create the AR_FOLLOWUP queue
  let queue = await prisma.queue.findUnique({
    where: { code: "AR_FOLLOWUP" },
  });

  if (!queue) {
    queue = await prisma.queue.create({
      data: {
        code: "AR_FOLLOWUP",
        name: "AR Follow-Up (Human Review)",
        slaFirstTouchMins: 480,   // 8 hours
        slaResolutionMins: 2880,  // 48 hours
      } as any,
    });
    console.log(`[ar-recovery] Created queue AR_FOLLOWUP: ${queue.id}`);
  }

  // Create the Exception
  await prisma.exception.create({
    data: {
      workItemId,
      type: "FINANCIAL_DISCREPANCY",
      machineSummary:
        "Invoice remains unpaid after 3 automated reminder attempts. Requires human follow-up.",
      likelyCauses: [
        "Customer dispute",
        "Payment processing issue",
        "Incorrect invoice",
        "Customer financial difficulty",
      ],
      attemptedRecoverySteps: [
        "Automated reminder email sent (attempt 1)",
        "Automated reminder email sent (attempt 2)",
        "Automated reminder email sent (attempt 3)",
      ],
      recommendedNextActions: [
        "Call customer directly",
        "Offer payment plan",
        "Escalate to collections",
      ],
      requiredHumanRole: "AR_SPECIALIST",
      ownerQueueId: queue.id,
    } as any,
  });

  // Update work item
  await prisma.workItem.update({
    where: { id: workItemId },
    data: {
      status: "EXCEPTION",
      assignedQueueId: queue.id,
      outcome: "FAILED",
      completedAt: new Date(),
    } as any,
  });

  await createAuditEntry(workItemId, "ESCALATED", {
    queueCode: "AR_FOLLOWUP",
    queueId: queue.id,
    message: "Escalated to human review after 3 failed automated attempts.",
  });

  console.log(`[ar-recovery] WorkItem ${workItemId} → ESCALATED to AR_FOLLOWUP`);
}

/**
 * Utility: log a generic audit event (used by workflow for COMPLETED events).
 */
export async function logAuditEvent(
  workItemId: string,
  type: string,
  payload: Record<string, unknown>
): Promise<void> {
  await createAuditEntry(workItemId, type, payload);
}
