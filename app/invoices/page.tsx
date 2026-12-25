import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";
import { calculateTotals, formatMoney } from "../../src/lib/money";
import { updateInvoiceStatus } from "./actions";

const pill: Record<string, string> = {
  DRAFT: "bg-border text-muted",
  SENT: "bg-accent-soft text-accent",
  PAID: "bg-success-soft text-success",
  OVERDUE: "bg-danger-soft text-danger",
};

const actionClass =
  "rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-accent-soft";

function StatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: string;
  label: string;
}) {
  return (
    <form action={updateInvoiceStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={actionClass}>
        {label}
      </button>
    </form>
  );
}

async function InvoicesContent() {
  const user = await getDbUser();
  const invoices = await prisma.invoice.findMany({
    where: { userId: user.id },
    include: { client: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  // An invoice is overdue only after its due date has passed
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-4 p-4 md:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Invoices</h1>
          <p className="mt-1 text-muted">
            {invoices.length === 0
              ? "Create your first invoice."
              : `${invoices.length} ${invoices.length === 1 ? "invoice" : "invoices"}`}
          </p>
        </div>
        <Link
          href="/invoices/new"
          className="rounded-full bg-sidebar px-5 py-3 text-sm font-medium text-white"
        >
          + New invoice
        </Link>
      </div>

      <ul className="grid gap-3">
        {invoices.length === 0 && (
          <li className="card text-muted">No invoices yet.</li>
        )}
        {invoices.map((inv) => {
          const { total } = calculateTotals(inv.items, inv.taxRate, inv.discount);
          const status =
            inv.status === "SENT" && inv.dueDate < startOfToday
              ? "OVERDUE"
              : inv.status;

          return (
            <li
              key={inv.id}
              className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  <p className="font-semibold">{inv.invoiceNumber}</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${pill[status]}`}
                  >
                    {status.charAt(0) + status.slice(1).toLowerCase()}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{inv.client.name}</p>
                <p className="text-sm text-muted">
                  Due {inv.dueDate.toLocaleDateString("en-US")}
                </p>
              </div>

              <div className="grid justify-items-start gap-3 sm:justify-items-end">
                <p className="text-xl font-semibold">
                  {formatMoney(total, user.currency)}
                </p>
                <div className="flex flex-wrap gap-2">
                  {inv.status === "DRAFT" && (
                    <StatusButton id={inv.id} status="SENT" label="Mark as sent" />
                  )}
                  {inv.status === "SENT" && (
                    <StatusButton id={inv.id} status="PAID" label="Mark as paid" />
                  )}
                  {inv.status === "PAID" && (
                    <StatusButton id={inv.id} status="SENT" label="Undo paid" />
                  )}
                  <a
                    href={`/invoices/${inv.id}/pdf`}
                    target="_blank"
                    className={actionClass}
                  >
                    View PDF
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <InvoicesContent />
    </Suspense>
  );
}