import { FastifyPluginAsync } from "fastify";
import { adminService } from "./admin.service.js";

export const adminRoutes: FastifyPluginAsync = async (server) => {
  server.post("/reset", async (req, reply) => {
    try {
      const result = await adminService.resetDemo();
      return result;
    } catch (error: any) {
      reply.status(500).send({ error: error.message });
    }
  });

  server.post("/seed", async (req, reply) => {
    try {
      const result = await adminService.seedDemo();
      return result;
    } catch (error: any) {
      reply.status(500).send({ error: error.message });
    }
  });
};
