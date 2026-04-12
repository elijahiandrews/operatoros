import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.exception.deleteMany();
  await prisma.auditEvent.deleteMany();
  await prisma.workItem.deleteMany();
  await prisma.invoice.deleteMany();
  console.log("DB Cleared.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
