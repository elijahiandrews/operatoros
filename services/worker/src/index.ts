/**
 * OperatorOS Worker — Entry Point
 *
 * Responsibilities:
 *   1. Connect to Temporal and run the Worker (processes workflows + activities)
 *   2. Poll the database for new RECEIVED WorkItems and start Temporal workflows
 */

import { Worker, NativeConnection } from "@temporalio/worker";
import { Connection, Client } from "@temporalio/client";
import { prisma } from "@operatoros/database";
import { fileURLToPath } from "node:url";

const TEMPORAL_ADDRESS =
  process.env["TEMPORAL_ADDRESS"] ?? "localhost:7233";
const TEMPORAL_NAMESPACE =
  process.env["TEMPORAL_NAMESPACE"] ?? "default";
const TEMPORAL_TASK_QUEUE =
  process.env["TEMPORAL_TASK_QUEUE"] ?? "operatoros-main";

const POLL_INTERVAL_MS = 30_000; // 30 seconds

async function run() {
  // ── Connect to Temporal ─────────────────────────────────────────────────────

  const nativeConn = await NativeConnection.connect({
    address: TEMPORAL_ADDRESS,
  });

  // Separate connection for the Client (used to start workflows)
  const clientConn = await Connection.connect({ address: TEMPORAL_ADDRESS });
  const client = new Client({
    connection: clientConn,
    namespace: TEMPORAL_NAMESPACE,
  });

  // ── Create and run the Temporal Worker ────────────────────────────────────────

  const workflowsPath = fileURLToPath(
    new URL("./workflows/arRecovery.workflow.ts", import.meta.url)
  );

  const worker = await Worker.create({
    connection: nativeConn,
    namespace: TEMPORAL_NAMESPACE,
    taskQueue: TEMPORAL_TASK_QUEUE,
    workflowsPath,
    activities: await import("./activities/arRecovery.activities.js"),
  });

  console.log(
    `[worker] Connected to Temporal at ${TEMPORAL_ADDRESS}` +
      ` — namespace: ${TEMPORAL_NAMESPACE} — queue: ${TEMPORAL_TASK_QUEUE}`
  );

  // ── Poll DB for new RECEIVED WorkItems and start Temporal workflows ───────────

  async function pollForNewWorkItems() {
    try {
      const newItems = await prisma.workItem.findMany({
        where: {
          domain: "ACCOUNTS_RECEIVABLE",
          workflowType: "AR_OVERDUE_RECOVERY",
          status: "RECEIVED",
        },
        select: { id: true },
      });

      for (const item of newItems) {
        // Optimistically mark as EXECUTING to prevent double-processing
        await prisma.workItem.update({
          where: { id: item.id },
          data: { status: "EXECUTING" } as any,
        });

        const workflowId = `ar-recovery-${item.id}`;

        try {
          await client.workflow.start("arRecoveryWorkflow", {
            taskQueue: TEMPORAL_TASK_QUEUE,
            workflowId,
            args: [item.id],
          });
          console.log(
            `[worker-poller] Started workflow ${workflowId}`
          );
        } catch (err: any) {
          const alreadyRunning =
            err?.name === "WorkflowExecutionAlreadyStartedError" ||
            err?.code === 6; // ALREADY_EXISTS gRPC code

          if (alreadyRunning) {
            console.log(
              `[worker-poller] Workflow ${workflowId} already running — skipping.`
            );
          } else {
            // Revert so it will be retried next poll
            await prisma.workItem.update({
              where: { id: item.id },
              data: { status: "RECEIVED" } as any,
            });
            console.error(
              `[worker-poller] Failed to start workflow ${workflowId}:`,
              err
            );
          }
        }
      }

      if (newItems.length > 0) {
        console.log(
          `[worker-poller] Processed ${newItems.length} new WorkItem(s).`
        );
      }
    } catch (err) {
      console.error("[worker-poller] Poll error:", err);
    }
  }

  // Run immediately on boot, then every 30 seconds
  void pollForNewWorkItems();
  setInterval(() => void pollForNewWorkItems(), POLL_INTERVAL_MS);

  console.log(
    `[worker-poller] Polling for new RECEIVED WorkItems every ${POLL_INTERVAL_MS / 1000}s`
  );

  // ── Run the Temporal worker (blocks until shutdown) ───────────────────────────
  await worker.run();
}

run().catch((err) => {
  console.error("[worker] Fatal error:", err);
  process.exit(1);
});
