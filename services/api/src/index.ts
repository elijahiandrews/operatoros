import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";

const HOST = process.env["API_HOST"] ?? "0.0.0.0";
const PORT = Number(process.env["API_PORT"] ?? 3001);

const server = Fastify({
  logger: {
    level: process.env["LOG_LEVEL"] ?? "info",
    ...(process.env["NODE_ENV"] === "development"
      ? { transport: { target: "pino-pretty" } }
      : {}),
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
// e.g. await server.register(import("./routes/work-items.js").then(m => m.default))

// ── Boot ─────────────────────────────────────────────────────────────────────

try {
  await server.listen({ host: HOST, port: PORT });
} catch (err) {
  server.log.error(err);
  process.exit(1);
}
