import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { workItemsService } from "./work-items.service.js";

const createWorkItemSchema = z.object({
  domain: z.enum([
    "ACCOUNTS_RECEIVABLE",
    "FREIGHT_OPS",
    "AP_EXCEPTIONS",
    "INSURANCE_INTAKE",
    "ECOMMERCE_OPS",
  ]),
  workflowType: z.string(),
  sourceSystem: z.string(),
  sourceReferenceId: z.string().optional(),
  caseId: z.string().optional(),
  intakePayload: z.record(z.any()).optional(),
  actorId: z.string().optional(),
});

// Using minimal enum set for parsing inputs where necessary
const listWorkItemsSchema = z.object({
  status: z.enum([
    "RECEIVED", "NORMALIZED", "CLASSIFIED", "ENRICHED", "PLANNED",
    "EXECUTING", "WAITING", "BLOCKED", "EXCEPTION", "HUMAN_REVIEW",
    "APPROVED", "REJECTED", "COMPLETED", "FAILED", "CANCELLED"
  ]).optional(),
  assignedQueueId: z.string().optional(),
});

const updateStatusSchema = z.object({
  status: z.enum([
    "RECEIVED", "NORMALIZED", "CLASSIFIED", "ENRICHED", "PLANNED",
    "EXECUTING", "WAITING", "BLOCKED", "EXCEPTION", "HUMAN_REVIEW",
    "APPROVED", "REJECTED", "COMPLETED", "FAILED", "CANCELLED"
  ]),
  actorId: z.string().optional(),
});

export const workItemsRoutes: FastifyPluginAsync = async (server) => {
  server.get("/", async (req, reply) => {
    const query = listWorkItemsSchema.parse(req.query);
    const items = await workItemsService.listWorkItems(query as any);
    return items;
  });

  server.get("/:id", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const item = await workItemsService.getWorkItem(params.id);
    if (!item) {
      return reply.status(404).send({ error: "Work item not found" });
    }
    return item;
  });

  server.post("/", async (req, reply) => {
    try {
      const body = createWorkItemSchema.parse(req.body);
      const item = await workItemsService.createWorkItem(body as any);
      return reply.status(201).send(item);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          error: "Validation Error",
          message: error.errors[0]?.message ?? error.message,
          details: error.errors,
        });
      }
      return reply.status(400).send({
        error: "Bad Request",
        message: error.message,
      });
    }
  });

  server.patch("/:id/status", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const body = updateStatusSchema.parse(req.body);
    const item = await workItemsService.updateStatus(params.id, body.status as any, body.actorId);
    return item;
  });

  // AR Recovery specific — returns active cases with amounts
  server.get("/active", async (_req, _reply) => {
    return workItemsService.getActiveArItems();
  });
};
