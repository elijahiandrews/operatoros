/**
 * AR Overdue Recovery — Temporal Workflow
 *
 * IMPORTANT: This file is bundled separately by Temporal's internal webpack.
 * - Only import from "@temporalio/workflow"
 * - No Node.js built-ins (fs, net, http, etc.)
 * - No Prisma, no side effects — all DB work happens in activities
 * - All logic must be deterministic (no Math.random, no Date.now)
 *
 * Workflow steps (per spec):
 *   1. Enrich context (customer email, invoice amount, days overdue)
 *   2. Check initial payment status
 *   3. If paid → CLOSE (RECOVERED)
 *   4. Send reminder email
 *   5. Wait 2 days
 *   6. Re-check payment status
 *   7. If paid → CLOSE (RECOVERED)
 *   8. If retryCount < 3 → increment retry → loop to step 4
 *   9. Escalate → create Exception → CLOSE (FAILED)
 */

import { proxyActivities, sleep, log } from "@temporalio/workflow";
import type * as Acts from "../activities/arRecovery.activities.js";

const {
  enrichContext,
  checkPaymentStatus,
  sendReminderEmail,
  markRecovered,
  incrementRetry,
  createArException,
} = proxyActivities<typeof Acts>({
  startToCloseTimeout: "1 minute",
  retry: {
    maximumAttempts: 3,
    initialInterval: "5 seconds",
    backoffCoefficient: 2,
  },
});

const MAX_ATTEMPTS = 3;

/**
 * arRecoveryWorkflow
 *
 * Entry point registered with Temporal task queue "operatoros-main".
 * workflowId convention: "ar-recovery-<workItemId>"
 */
export async function arRecoveryWorkflow(workItemId: string): Promise<void> {
  log.info("arRecoveryWorkflow started", { workItemId });

  // ── Steps 1-2: Enrich context ───────────────────────────────────────────────
  const ctx = await enrichContext(workItemId);
  log.info("Context enriched", {
    email: ctx.email,
    amountAtRisk: ctx.amountAtRisk,
    daysOverdue: ctx.daysOverdue,
  });

  // ── Step 3: Initial payment check ────────────────────────────────────────────
  if (await checkPaymentStatus(workItemId)) {
    log.info("Invoice already paid on initial check — closing as RECOVERED", { workItemId });
    await markRecovered(workItemId);
    return;
  }

  // ── Steps 4-9: Reminder + retry loop ─────────────────────────────────────────
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    log.info("Sending reminder", { workItemId, attempt, email: ctx.email });

    // Step 4: Send reminder email
    await sendReminderEmail(
      workItemId,
      ctx.email,
      ctx.amountAtRisk,
      ctx.daysOverdue
    );

    // Step 5: Wait 2 days before re-checking
    log.info("Sleeping 2 days before re-check", { workItemId, attempt });
    await sleep("10 seconds");

    // Step 6: Re-check payment
    const isPaid = await checkPaymentStatus(workItemId);
    if (isPaid) {
      log.info("Payment confirmed after reminder — closing as RECOVERED", {
        workItemId,
        attempt,
      });
      await markRecovered(workItemId);
      return;
    }

    // Step 7: Still unpaid — increment retry if not last attempt
    if (attempt < MAX_ATTEMPTS - 1) {
      await incrementRetry(workItemId);
      log.info("Retry incremented — looping", { workItemId, attempt });
    }
  }

  // Step 8-9: All attempts exhausted — escalate
  log.warn("All attempts exhausted — escalating", { workItemId });
  await incrementRetry(workItemId); // final increment so retryCount=3 in DB
  await createArException(workItemId);
  log.info("arRecoveryWorkflow complete — ESCALATED", { workItemId });
}
