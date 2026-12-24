import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";
import { calculateTotals, formatMoney } from "../../src/lib/money";

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border p-4">
      <p className="text-sm opacity-70">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

async function DashboardContent() {
  const user = await getDbUser();
  const invoices = await prisma.invoice.findMany({
    where: { userId: user.id },
    include: { client: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();
  // An invoice is overdue only after its due date has passed
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  // Last 6 months, oldest first
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString("en-US", { month: "short" }),
      total: 0,
    };
  });

  let earned = 0;
  let pending = 0;
  let overdue = 0;

  const rows = invoices.map((inv) => {
    const { total } = calculateTotals(inv.items, inv.taxRate, inv.discount);
    if (inv.status === "PAID") {
      earned += total;
      const key = `${inv.issueDate.getFullYear()}-${inv.issueDate.getMonth()}`;
      const month = months.find((m) => m.key === key);
      if (month) month.total += total;
    }
    if (inv.status === "SENT") {
      if (inv.dueDate < startOfToday) overdue += total;
      else pending += total;
    }
    return { inv, total };
  });

  const money = (cents: number) => formatMoney(cents, user.currency);
  const maxMonth = Math.max(...months.map((m) => m.total), 1);

  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Welcome, {user.name ?? user.email}
        </h1>
        <div className="flex gap-4 text-sm underline">
          <Link href="/clients">Clients</Link>
          <Link href="/invoices">Invoices</Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <StatCard label="Earned" value={money(earned)} />
        <StatCard label="Pending" value={money(pending)} />
        <StatCard label="Overdue" value={money(overdue)} />
      </div>

      <h2 className="mt-10 text-lg font-bold">Income, last 6 months</h2>
      <div className="mt-3 flex h-48 gap-3 rounded border p-4">
        {months.map((m) => (
          <div
            key={m.key}
            className="flex h-full flex-1 flex-col items-center gap-1"
          >
            <span className="h-4 text-xs opacity-70">
              {m.total > 0 ? money(m.total) : ""}
            </span>
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t bg-white/80"
                style={{ height: `${(m.total / maxMonth) * 100}%` }}
              />
            </div>
            <span className="text-xs opacity-70">{m.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-lg font-bold">Recent invoices</h2>
        <Link href="/invoices/new" className="text-sm underline">
          + New invoice
        </Link>
      </div>

      <ul className="mt-3 grid gap-3">
        {rows.length === 0 && (
          <li className="opacity-60">No invoices yet. Create your first one.</li>
        )}
        {rows.slice(0, 5).map(({ inv, total }) => (
          <li
            key={inv.id}
            className="flex items-center justify-between rounded border p-3"
          >
            <div>
              <p className="font-medium">{inv.invoiceNumber}</p>
              <p className="text-sm opacity-70">{inv.client.name}</p>
            </div>
            <div className="text-right">
              <p className="font-bold">{money(total)}</p>
              <p className="text-xs opacity-70">{inv.status}</p>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <DashboardContent />
    </Suspense>
  );
}