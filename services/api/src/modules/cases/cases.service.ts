import { prisma, Domain } from "@operatoros/database";

export class CasesService {
  async listCases(filters: { domain?: Domain } = {}) {
    return prisma.case.findMany({
      where: {
        ...(filters.domain && { domain: filters.domain }),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getCase(id: string) {
    return prisma.case.findUnique({
      where: { id },
    });
  }

  async createCase(data: { domain: Domain; summary?: string; counterpartyId?: string; }) {
    return prisma.case.create({
      data: {
        domain: data.domain,
        summary: data.summary ?? "",
        counterpartyId: data.counterpartyId ?? null,
      } as any,
    });
  }
}

export const casesService = new CasesService();
