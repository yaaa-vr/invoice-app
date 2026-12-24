import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "../../../../src/lib/prisma";
import { getDbUser } from "../../../../src/lib/user";
import InvoicePdf from "../../../../src/lib/invoice-pdf";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getDbUser();

  // Only finds the invoice if it belongs to the logged-in user
  const invoice = await prisma.invoice.findFirst({
    where: { id, userId: user.id },
    include: { client: true, items: true },
  });
  if (!invoice) return new Response("Invoice not found", { status: 404 });

  const buffer = await renderToBuffer(
    <InvoicePdf
      invoice={{
        invoiceNumber: invoice.invoiceNumber,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        taxRate: invoice.taxRate,
        discount: invoice.discount,
        notes: invoice.notes,
        businessName: user.businessName ?? user.name ?? "Your Business",
        currency: user.currency,
        client: invoice.client,
        items: invoice.items,
      }}
    />
  );

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${invoice.invoiceNumber}.pdf"`,
    },
  });
}