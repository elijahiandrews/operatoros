import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding invoices...");

  const now = new Date();
  const daysAgo = (n: number) =>
    new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  const invoices = [
    // --- Expected RECOVERED ---
    { invoiceId: "INV-2000", customerName: "Success Corp", customerEmail: "ap@success.com", amountCents: 100000, dueDate: daysAgo(20), status: "UNPAID" },
    { invoiceId: "INV-2001", customerName: "Speedy Pay Inc", customerEmail: "billing@speedypay.com", amountCents: 250000, dueDate: daysAgo(25), status: "UNPAID" },
    { invoiceId: "INV-2002", customerName: "Good Payer", customerEmail: "finance@goodpayer.com", amountCents: 50000, dueDate: daysAgo(30), status: "UNPAID" },
    { invoiceId: "INV-2003", customerName: "Reliable Ltd", customerEmail: "accounts@reliable.com", amountCents: 75000, dueDate: daysAgo(22), status: "UNPAID" },
    { invoiceId: "INV-2004", customerName: "Quick Settle", customerEmail: "pay@quicksettle.com", amountCents: 120000, dueDate: daysAgo(18), status: "UNPAID" },
    { invoiceId: "INV-2005", customerName: "Fair Deal", customerEmail: "finance@fairdeal.com", amountCents: 90000, dueDate: daysAgo(15), status: "UNPAID" },
    { invoiceId: "INV-2006", customerName: "Prompt Co", customerEmail: "ap@prompt.com", amountCents: 300000, dueDate: daysAgo(40), status: "UNPAID" },

    // --- Expected ESCALATED ---
    { invoiceId: "INV-2007", customerName: "Stubborn Org", customerEmail: "ignore@stubborn.com", amountCents: 500000, dueDate: daysAgo(45), status: "UNPAID" },
    { invoiceId: "INV-2008", customerName: "Ghosting Inc", customerEmail: "gone@ghosting.com", amountCents: 800000, dueDate: daysAgo(60), status: "UNPAID" },
    { invoiceId: "INV-2009", customerName: "Silent Partner", customerEmail: "shh@silent.com", amountCents: 45000, dueDate: daysAgo(50), status: "UNPAID" },
    { invoiceId: "INV-2010", customerName: "Delayed Decision", customerEmail: "wait@delayed.com", amountCents: 110000, dueDate: daysAgo(35), status: "UNPAID" },
    { invoiceId: "INV-2011", customerName: "Tough Crowd", customerEmail: "no@toughcrowd.com", amountCents: 650000, dueDate: daysAgo(55), status: "UNPAID" },
    { invoiceId: "INV-2012", customerName: "Hard Case", customerEmail: "nope@hardcase.com", amountCents: 999900, dueDate: daysAgo(70), status: "UNPAID" },

    // --- Edge Cases ---
    { invoiceId: "INV-ERR-99", customerName: "Broken Context", customerEmail: "", amountCents: 150000, dueDate: daysAgo(20), status: "UNPAID" },
    { invoiceId: "INV-ERR-00", customerName: "Missing Data", customerEmail: "test@missing.com", amountCents: 0, dueDate: daysAgo(30), status: "UNPAID" },
  ];

  for (const inv of invoices) {
    await prisma.invoice.upsert({
      where: { invoiceId: inv.invoiceId },
      update: {
        status: inv.status,
        amountCents: inv.amountCents,
        dueDate: inv.dueDate,
      },
      create: inv as any,
    });
  }

  console.log(`✅ Seeded ${invoices.length} invoices.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
