/**
 * AR Detection Job
 *
 * Runs on a fixed interval inside the API process.
 * Creates WorkItems for newly detected overdue invoices.
 * The Temporal worker polls for RECEIVED WorkItems and starts workflows.
 */

import { arDetectionService } from "../modules/detection/ar-detection.service.js";

const INTERVAL_MS = 30_000; // 30 seconds

async function runDetectionCycle(): Promise<void> {
  try {
    const created = await arDetectionService.createWorkItemsForOverdue();
    if (created.length > 0) {
      console.log(
        `[ar-detection-job] Created ${created.length} new WorkItem(s) for overdue invoices.`
      );
    } else {
      console.log(
        "[ar-detection-job] Scan complete — no new overdue invoices found."
      );
    }
  } catch (err) {
    console.error("[ar-detection-job] Detection cycle error:", err);
  }
}

export function startArDetectionJob(): void {
  console.log(
    `[ar-detection-job] Started — scanning every ${INTERVAL_MS / 1000}s`
  );
  // Run immediately on boot, then on interval
  void runDetectionCycle();
  setInterval(() => void runDetectionCycle(), INTERVAL_MS);
}
