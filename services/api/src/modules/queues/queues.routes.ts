import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { queuesService } from "./queues.service.js";

const listQueuesSchema = z.object({
  search: z.string().optional(),
});

const createQueueSchema = z.object({
  code: z.string(),
  name: z.string(),
  slaFirstTouchMins: z.number().int().optional(),
  slaResolutionMins: z.number().int().optional(),
});

export const queuesRoutes: FastifyPluginAsync = async (server) => {
  server.get("/", async (req, reply) => {
    const query = listQueuesSchema.parse(req.query);
    const queues = await queuesService.listQueues(query as any);
    return queues;
  });

  server.get("/:id", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const queue = await queuesService.getQueue(params.id);
    if (!queue) {
      return reply.status(404).send({ error: "Queue not found" });
    }
    return queue;
  });

  server.post("/", async (req, reply) => {
    const body = createQueueSchema.parse(req.body);
    const queue = await queuesService.createQueue(body as any);
    return reply.status(201).send(queue);
  });
};
