import { FastifyInstance } from "fastify";
import { invoicesService } from "./invoices.service.js";

export async function invoicesRoutes(server: FastifyInstance) {
  server.get("/", async (request, reply) => {
    try {
      return await invoicesService.findAll();
    } catch (error: any) {
      reply.status(500).send({ error: error.message });
    }
  });

  server.get("/:id", async (request: any, reply) => {
    try {
      const invoice = await invoicesService.findOne(request.params.id);
      if (!invoice) return reply.status(404).send({ error: "Invoice not found" });
      return invoice;
    } catch (error: any) {
      reply.status(500).send({ error: error.message });
    }
  });

  server.patch("/:id/pay", async (request: any, reply) => {
    try {
      const invoice = await invoicesService.payInvoice(request.params.id);
      return invoice;
    } catch (error: any) {
      reply.status(500).send({ error: error.message });
    }
  });

  server.post("/", async (request: any, reply) => {
    try {
      const invoice = await invoicesService.createInvoice(request.body);
      return reply.status(201).send(invoice);
    } catch (error: any) {
      reply.status(500).send({ error: error.message });
    }
  });
}
