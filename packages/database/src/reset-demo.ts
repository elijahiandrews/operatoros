import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning up for Demo Reset...");

  // Delete in order of dependency (children first)
  await prisma.auditEvent.deleteMany();
  await prisma.exception.deleteMany();
  await prisma.approval.deleteMany();
  await prisma.task.deleteMany();
  await prisma.workItem.deleteMany();
  await prisma.invoice.deleteMany();

  console.log("Demo environment reset to clean state.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
