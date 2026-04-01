import { Worker, NativeConnection } from "@temporalio/worker";

const TEMPORAL_ADDRESS = process.env["TEMPORAL_ADDRESS"] ?? "localhost:7233";
const TEMPORAL_NAMESPACE = process.env["TEMPORAL_NAMESPACE"] ?? "default";
const TEMPORAL_TASK_QUEUE = process.env["TEMPORAL_TASK_QUEUE"] ?? "operatoros-main";

async function run() {
  const connection = await NativeConnection.connect({ address: TEMPORAL_ADDRESS });

  const worker = await Worker.create({
    connection,
    namespace: TEMPORAL_NAMESPACE,
    taskQueue: TEMPORAL_TASK_QUEUE,
    // Workflow and activity bundles are registered here as they are implemented.
    // workflowsPath: new URL("./workflows/index.js", import.meta.url).pathname,
    // activities: await import("./activities/index.js"),
  });

  console.log(
    `[worker] Connected to Temporal at ${TEMPORAL_ADDRESS} — namespace: ${TEMPORAL_NAMESPACE} — queue: ${TEMPORAL_TASK_QUEUE}`,
  );

  await worker.run();
}

run().catch((err) => {
  console.error("[worker] Fatal error:", err);
  process.exit(1);
});
