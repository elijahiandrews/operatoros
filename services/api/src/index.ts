import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { casesRoutes } from "./modules/cases/cases.routes.js";
import { workItemsRoutes } from "./modules/work-items/work-items.routes.js";
import { exceptionsRoutes } from "./modules/exceptions/exceptions.routes.js";
import { approvalsRoutes } from "./modules/approvals/approvals.routes.js";
import { queuesRoutes } from "./modules/queues/queues.routes.js";
import { auditRoutes } from "./modules/audit/audit.routes.js";
import { metricsRoutes } from "./modules/metrics/metrics.routes.js";
import { invoicesRoutes } from "./modules/invoices/invoices.routes.js";
import { adminRoutes } from "./modules/admin/admin.routes.js";
import { startArDetectionJob } from "./jobs/run-ar-detection.js";

const HOST = process.env["API_HOST"] ?? "0.0.0.0";
const PORT = Number(process.env["API_PORT"] ?? 3001);

const server = Fastify({
  logger: {
    level: process.env["LOG_LEVEL"] ?? "info",
  },
});

// ── Plugins ──────────────────────────────────────────────────────────────────

await server.register(cors, {
  origin: process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000",
  credentials: true,
});

await server.register(helmet);

// ── Health ───────────────────────────────────────────────────────────────────

server.get("/health", async () => ({
  status: "ok",
  service: "api",
  timestamp: new Date().toISOString(),
}));

// ── Routes (register as features are built) ──────────────────────────────────
await server.register(casesRoutes, { prefix: "/cases" });
await server.register(workItemsRoutes, { prefix: "/work-items" });
await server.register(exceptionsRoutes, { prefix: "/exceptions" });
await server.register(approvalsRoutes, { prefix: "/approvals" });
await server.register(queuesRoutes, { prefix: "/queues" });
await server.register(auditRoutes, { prefix: "/audit" });
await server.register(metricsRoutes, { prefix: "/metrics" });
await server.register(invoicesRoutes, { prefix: "/invoices" });
await server.register(adminRoutes, { prefix: "/admin" });

// ── Boot ─────────────────────────────────────────────────────────────────────

try {
  await server.listen({ host: HOST, port: PORT });
  // Start AR detection job AFTER the server is ready
  startArDetectionJob();
} catch (err) {
  server.log.error(err);
  process.exit(1);
}
