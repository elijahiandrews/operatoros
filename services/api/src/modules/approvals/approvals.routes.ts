import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { approvalsService } from "./approvals.service";

const listApprovalsSchema = z.object({
  workItemId: z.string().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});

const createApprovalSchema = z.object({
  workItemId: z.string(),
  requestedById: z.string().optional(),
  contextPacket: z.record(z.any()).optional(),
});

const decideApprovalSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  decidedById: z.string(),
  decisionReason: z.string().optional(),
});

export const approvalsRoutes: FastifyPluginAsync = async (server) => {
  server.get("/", async (req, reply) => {
    const query = listApprovalsSchema.parse(req.query);
    const approvals = await approvalsService.listApprovals(query as any);
    return approvals;
  });

  server.get("/:id", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const approval = await approvalsService.getApproval(params.id);
    if (!approval) {
      return reply.status(404).send({ error: "Approval not found" });
    }
    return approval;
  });

  server.post("/", async (req, reply) => {
    const body = createApprovalSchema.parse(req.body);
    const approval = await approvalsService.createApproval(body as any);
    return reply.status(201).send(approval);
  });

  server.post("/:id/decide", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const body = decideApprovalSchema.parse(req.body);
    const approval = await approvalsService.decideApproval(params.id, body as any);
    return approval;
  });
};
