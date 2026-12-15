"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";

const invoiceSchema = z.object({
  clientId: z.string().min(1, "Choose a client"),
  dueDate: z.coerce.date(),
  taxRate: z.number().min(0).max(100),
  discount: z.number().int().min(0), // in cents
  notes: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        description: z.string().trim().min(1, "Description is required"),
        quantity: z.number().int().min(1),
        rate: z.number().int().min(0), // in cents
      })
    )
    .min(1, "Add at least one item"),
});

export type InvoiceInput = z.input<typeof invoiceSchema>;

export async function createInvoice(input: InvoiceInput) {
  const user = await getDbUser();

  const parsed = invoiceSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid invoice" };
  }
  const data = parsed.data;

  // The client must belong to the logged-in user
  const client = await prisma.client.findFirst({
    where: { id: data.clientId, userId: user.id },
  });
  if (!client) return { error: "Client not found" };

  // Next invoice number for this user: INV-0001, INV-0002, ...
  const count = await prisma.invoice.count({ where: { userId: user.id } });
  const invoiceNumber = `INV-${String(count + 1).padStart(4, "0")}`;

  await prisma.invoice.create({
    data: {
      userId: user.id,
      clientId: data.clientId,
      invoiceNumber,
      dueDate: data.dueDate,
      taxRate: data.taxRate,
      discount: data.discount,
      notes: data.notes || null,
      items: { create: data.items },
    },
  });

  revalidatePath("/invoices");
  redirect("/invoices");
}
const statusSchema = z.enum(["DRAFT", "SENT", "PAID"]);

export async function updateInvoiceStatus(formData: FormData) {
  const user = await getDbUser();

  const id = formData.get("id");
  const status = statusSchema.safeParse(formData.get("status"));
  if (typeof id !== "string" || !status.success) return;

  // Only updates if the invoice belongs to the logged-in user
  await prisma.invoice.updateMany({
    where: { id, userId: user.id },
    data: { status: status.data },
  });
  revalidatePath("/invoices");
}