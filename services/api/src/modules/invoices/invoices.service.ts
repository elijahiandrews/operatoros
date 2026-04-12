import { prisma } from "@operatoros/database";

export class InvoicesService {
  async findAll() {
    return prisma.invoice.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(invoiceId: string) {
    return prisma.invoice.findUnique({
      where: { invoiceId },
    });
  }

  async payInvoice(invoiceId: string) {
    const invoice = await prisma.invoice.update({
      where: { invoiceId },
      data: { status: "PAID" },
    });

    console.log(`[invoices-service] Invoice ${invoiceId} marked as PAID via API`);
    return invoice;
  }

  async createInvoice(data: {
    invoiceId: string;
    customerEmail: string;
    customerName: string;
    amountCents: number;
    dueDate: string | Date;
    status?: string;
  }) {
    return prisma.invoice.create({
      data: {
        invoiceId: data.invoiceId,
        customerEmail: data.customerEmail,
        customerName: data.customerName,
        amountCents: data.amountCents,
        dueDate: new Date(data.dueDate),
        status: data.status || "UNPAID",
      } as any,
    });
  }
}

export const invoicesService = new InvoicesService();
