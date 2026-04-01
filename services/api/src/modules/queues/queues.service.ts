import { prisma } from "@operatoros/database";

export class QueuesService {
  async listQueues(filters: { search?: string } = {}) {
    const whereParams: any = {};
    if (filters.search) {
      whereParams.OR = [
        { code: { contains: filters.search, mode: "insensitive" } },
        { name: { contains: filters.search, mode: "insensitive" } },
      ];
    }
    return prisma.queue.findMany({
      where: whereParams,
      orderBy: { name: "asc" },
    });
  }

  async getQueue(id: string) {
    return prisma.queue.findUnique({
      where: { id },
      include: {
        _count: {
          select: { workItems: true, exceptions: true },
        },
      },
    });
  }

  async createQueue(data: {
    code: string;
    name: string;
    slaFirstTouchMins?: number;
    slaResolutionMins?: number;
  }) {
    return prisma.queue.create({
      data: {
        code: data.code,
        name: data.name,
        slaFirstTouchMins: data.slaFirstTouchMins ?? null,
        slaResolutionMins: data.slaResolutionMins ?? null,
      } as any,
    });
  }
}

export const queuesService = new QueuesService();
