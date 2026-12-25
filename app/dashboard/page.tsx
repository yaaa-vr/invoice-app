import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";
import { calculateTotals, formatMoney } from "../../src/lib/money";
import Greeting from "../../src/components/greeting";

const pill: Record<string, string> = {
  DRAFT: "bg-border text-muted",
  SENT: "bg-accent-soft text-accent",
  PAID: "bg-success-soft text-success",
  OVERDUE: "bg-danger-soft text-danger",
};

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="card">
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${tone ?? ""}`}>{value}</p>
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
    const status =
      inv.status === "SENT" && inv.dueDate < startOfToday
        ? "OVERDUE"
        : inv.status;

    if (inv.status === "PAID") {
      earned += total;
      const key = `${inv.issueDate.getFullYear()}-${inv.issueDate.getMonth()}`;
      const month = months.find((m) => m.key === key);
      if (month) month.total += total;
    }
    if (status === "OVERDUE") overdue += total;
    if (status === "SENT") pending += total;

    return { inv, total, status };
  });

  const money = (cents: number) => formatMoney(cents, user.currency);
  const maxMonth = Math.max(...months.map((m) => m.total), 1);
  const firstName =
    user.name?.split(" ")[0] ?? user.email.split("@")[0] ?? "there";

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-4 p-4 md:p-6">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div
          className="card flex min-h-64 flex-col justify-center"
          style={{
            background: "linear-gradient(135deg, var(--accent-soft), var(--card))",
          }}
        >
          <p className="text-lg text-muted">
            <Greeting />,
          </p>
          <h1 className="font-display text-5xl leading-tight md:text-6xl">
            {firstName}.
          </h1>
          <p className="mt-2 text-muted">
            Here’s your business overview for today.
          </p>
          <Link
            href="/invoices/new"
            className="mt-5 w-fit rounded-full bg-sidebar px-5 py-3 text-sm font-medium text-white"
          >
            Create invoice →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Total invoices" value={String(invoices.length)} />
          <StatCard label="Earned" value={money(earned)} />
          <StatCard label="Pending" value={money(pending)} />
          <StatCard label="Overdue" value={money(overdue)} tone="text-danger" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="card bg-sidebar text-white" style={{ background: "var(--sidebar)" }}>
          <p className="font-semibold">Income, last 6 months</p>
          <p className="mt-2 text-3xl font-semibold">{money(earned)}</p>
          <div className="mt-4 flex h-40 gap-3">
            {months.map((m) => (
              <div
                key={m.key}
                className="flex h-full flex-1 flex-col items-center gap-1"
              >
                <span className="h-4 text-xs text-sidebar-text">
                  {m.total > 0 ? money(m.total) : ""}
                </span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t bg-[#7bc49a]"
                    style={{ height: `${(m.total / maxMonth) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-sidebar-text">{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Recent invoices</p>
            <Link href="/invoices" className="text-sm underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 grid gap-4">
            {rows.length === 0 && (
              <li className="text-muted">
                No invoices yet. Create your first one.
              </li>
            )}
            {rows.slice(0, 5).map(({ inv, total, status }) => (
              <li key={inv.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{inv.invoiceNumber}</p>
                  <p className="text-sm text-muted">{inv.client.name}</p>
                </div>
                <div className="grid justify-items-end gap-1">
                  <p className="font-semibold">{money(total)}</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${pill[status]}`}
                  >
                    {status.charAt(0) + status.slice(1).toLowerCase()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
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