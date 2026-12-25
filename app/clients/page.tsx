import { Suspense } from "react";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";
import { createClient, deleteClient } from "./actions";

const field =
  "w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent";

async function ClientsContent() {
  const user = await getDbUser();
  const clients = await prisma.client.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-4 p-4 md:p-6">
      <div>
        <h1 className="font-display text-4xl">Clients</h1>
        <p className="mt-1 text-muted">
          {clients.length === 0
            ? "Add your first client to start invoicing."
            : `${clients.length} ${clients.length === 1 ? "client" : "clients"}`}
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.2fr]">
        <form action={createClient} className="card grid gap-3">
          <p className="font-semibold">New client</p>
          <input name="name" placeholder="Client name" required className={field} />
          <input
            name="email"
            type="email"
            placeholder="Client email"
            required
            className={field}
          />
          <input name="address" placeholder="Address (optional)" className={field} />
          <button
            type="submit"
            className="rounded-full bg-sidebar px-5 py-3 text-sm font-medium text-white"
          >
            Add client
          </button>
        </form>

        <ul className="grid gap-3">
          {clients.length === 0 && (
            <li className="card text-muted">No clients yet.</li>
          )}
          {clients.map((c) => (
            <li key={c.id} className="card flex items-center gap-4 !p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent">
                {c.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{c.name}</p>
                <p className="truncate text-sm text-muted">{c.email}</p>
                {c.address && (
                  <p className="truncate text-sm text-muted">{c.address}</p>
                )}
              </div>
              <form action={deleteClient}>
                <input type="hidden" name="id" value={c.id} />
                <button
                  type="submit"
                  className="rounded-full bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger"
                >
                  Delete
                </button>
              </form>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default function ClientsPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <ClientsContent />
    </Suspense>
  );
}