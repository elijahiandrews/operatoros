import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding single test invoice...");
  await prisma.invoice.create({
    data: {
      invoiceId: "INV-DEMO-001",
      customerName: "Acme Corp",
      customerEmail: "acme@example.com",
      amountCents: 500000, // $5,000.00
      dueDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days overdue
      status: "UNPAID",
    } as any,
  });
  console.log("Invoice INV-DEMO-001 seeded.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
