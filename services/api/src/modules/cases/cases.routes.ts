import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { casesService } from "./cases.service.js";

const createCaseSchema = z.object({
  domain: z.enum([
    "ACCOUNTS_RECEIVABLE",
    "FREIGHT_OPS",
    "AP_EXCEPTIONS",
    "INSURANCE_INTAKE",
    "ECOMMERCE_OPS",
  ]),
  summary: z.string().default(""),
  counterpartyId: z.string().optional(),
});

const listCasesSchema = z.object({
  domain: z.enum([
    "ACCOUNTS_RECEIVABLE",
    "FREIGHT_OPS",
    "AP_EXCEPTIONS",
    "INSURANCE_INTAKE",
    "ECOMMERCE_OPS",
  ]).optional(),
});

export const casesRoutes: FastifyPluginAsync = async (server) => {
  server.get("/", async (req, reply) => {
    const query = listCasesSchema.parse(req.query);
    const cases = await casesService.listCases(query as any);
    return cases;
  });

  server.get("/:id", async (req, reply) => {
    const params = z.object({ id: z.string() }).parse(req.params);
    const c = await casesService.getCase(params.id);
    if (!c) {
      return reply.status(404).send({ error: "Case not found" });
    }
    return c;
  });

  server.post("/", async (req, reply) => {
    const body = createCaseSchema.parse(req.body);
    const c = await casesService.createCase(body as any);
    return reply.status(201).send(c);
  });
};
