import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { exceptionsService } from "./exceptions.service.js";

const createExceptionSchema = z.object({
  workItemId: z.string(),
  type: z.enum([
    "MISSING_DATA", "CONFLICTING_DATA", "EXTERNAL_DEPENDENCY_UNAVAILABLE",
    "INTEGRATION_FAILURE", "LOW_CONFIDENCE", "POLICY_CONFLICT",
    "SLA_BREACH_RISK", "DUPLICATE_RECORD_RISK", "UNCLEAR_OWNERSHIP",
    "COMMUNICATION_FAILURE", "FINANCIAL_DISCREPANCY"
  ]),
  machineSummary: z.string(),
  ownerQueueId: z.string().optional(),
  ownerUserId: z.string().optional(),
  actorId: z.string().optional(),
}).refine(data => data.ownerQueueId || data.ownerUserId, {
  message: "ownerUserId or ownerQueueId is required",
});

const listExceptionsSchema = z.object({
  workItemId: z.string().optional(),
  ownerQueueId: z.string().optional(),
});

const resolveExceptionSchema = z.object({
  actorId: z.string().optional(),
});

export const exceptionsRoutes: FastifyPluginAsync = async (server) => {
  server.get("/", async (req, reply) => {
    const query = listExceptionsSchema.parse(req.query);
    const exceptions = await exceptionsService.listExceptions(query as any);
    return exceptions;
  });

  server.get("/:id", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const ex = await exceptionsService.getException(params.id);
    if (!ex) {
      return reply.status(404).send({ error: "Exception not found" });
    }
    return ex;
  });

  server.post("/", async (req, reply) => {
    try {
      const body = createExceptionSchema.parse(req.body);
      const ex = await exceptionsService.createException(body as any);
      return reply.status(201).send(ex);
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

  server.post("/:id/resolve", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const body = resolveExceptionSchema.parse(req.body);
    const ex = await exceptionsService.resolveException(params.id, body.actorId);
    return ex;
  });
};
