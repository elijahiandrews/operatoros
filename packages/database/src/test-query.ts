import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const items = await prisma.workItem.findMany();
  console.log(JSON.stringify(items.map(w => ({ id: w.id, key: w.intakeIdempotencyKey, status: w.status, retryCount: w.retryCount, outcome: w.outcome })), null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
