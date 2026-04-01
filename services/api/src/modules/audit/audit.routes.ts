import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { auditService } from "./audit.service.js";

const listAuditEventsSchema = z.object({
  workItemId: z.string().optional(),
  type: z.enum([
    "WORK_ITEM_CREATED",
    "STATUS_CHANGED",
    "ACTION_PROPOSED",
    "ACTION_EXECUTED",
    "HUMAN_DECISION",
    "EXCEPTION_RAISED",
    "RETRY_ATTEMPTED",
    "ESCALATED",
    "INTEGRATION_CALLED",
    "AGENT_INVOKED",
  ]).optional(),
});

export const auditRoutes: FastifyPluginAsync = async (server) => {
  server.get("/", async (req, reply) => {
    const query = listAuditEventsSchema.parse(req.query);
    const events = await auditService.listEvents(query as any);
    return events;
  });

  server.get("/:id", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const event = await auditService.getEvent(params.id);
    if (!event) {
      return reply.status(404).send({ error: "Audit event not found" });
    }
    return event;
  });
};
