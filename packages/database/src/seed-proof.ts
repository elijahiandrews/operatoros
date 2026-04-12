import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding End-to-End Proof Invoice...");
  await prisma.invoice.create({
    data: {
      invoiceId: "INV-PROOF-001",
      customerName: "Proof Customer",
      customerEmail: "proof@example.com",
      amountCents: 125000, // $1,250.00
      dueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days overdue
      status: "UNPAID",
    } as any,
  });
  console.log("Invoice INV-PROOF-001 seeded.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
