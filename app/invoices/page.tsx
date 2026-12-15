import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";
import { calculateTotals, formatMoney } from "../../src/lib/money";

const badge: Record<string, string> = {
  DRAFT: "bg-gray-500/20 text-gray-300",
  SENT: "bg-blue-500/20 text-blue-300",
  PAID: "bg-green-500/20 text-green-300",
  OVERDUE: "bg-red-500/20 text-red-300",
};

async function InvoicesContent() {
  const user = await getDbUser();
  const invoices = await prisma.invoice.findMany({
    where: { userId: user.id },
    include: { client: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();

  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Invoices</h1>
        <Link
          href="/invoices/new"
          className="rounded bg-white px-3 py-2 text-sm font-medium text-black"
        >
          + New invoice
        </Link>
      </div>

      <ul className="mt-6 grid gap-3">
        {invoices.length === 0 && (
          <li className="opacity-60">No invoices yet. Create your first one.</li>
        )}
        {invoices.map((inv) => {
          const { total } = calculateTotals(inv.items, inv.taxRate, inv.discount);
          // A sent invoice past its due date counts as overdue
          const status =
            inv.status === "SENT" && inv.dueDate < now ? "OVERDUE" : inv.status;

          return (
            <li
              key={inv.id}
              className="flex items-center justify-between rounded border p-4"
            >
              <div>
                <p className="font-medium">{inv.invoiceNumber}</p>
                <p className="text-sm opacity-70">{inv.client.name}</p>
                <p className="text-sm opacity-70">
                  Due {inv.dueDate.toLocaleDateString("en-US")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatMoney(total)}</p>
                <span
                  className={`mt-1 inline-block rounded px-2 py-0.5 text-xs ${badge[status]}`}
                >
                  {status}
                </span>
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