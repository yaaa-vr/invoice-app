import { Suspense } from "react";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";
import { createClient, deleteClient } from "./actions";

async function ClientsContent() {
  const user = await getDbUser();
  const clients = await prisma.client.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-bold">Clients</h1>

      <form action={createClient} className="mt-6 grid gap-3">
        <input
          name="name"
          placeholder="Client name"
          required
          className="rounded border bg-transparent p-2"
        />
        <input
          name="email"
          type="email"
          placeholder="Client email"
          required
          className="rounded border bg-transparent p-2"
        />
        <input
          name="address"
          placeholder="Address (optional)"
          className="rounded border bg-transparent p-2"
        />
        <button
          type="submit"
          className="rounded bg-white p-2 font-medium text-black"
        >
          Add client
        </button>
      </form>

      <ul className="mt-8 grid gap-3">
        {clients.length === 0 && (
          <li className="opacity-60">No clients yet. Add your first one above.</li>
        )}
        {clients.map((c) => (
          <li
            key={c.id}
            className="flex items-center justify-between rounded border p-3"
          >
            <div>
              <p className="font-medium">{c.name}</p>
              <p className="text-sm opacity-70">{c.email}</p>
              {c.address && <p className="text-sm opacity-70">{c.address}</p>}
            </div>
            <form action={deleteClient}>
              <input type="hidden" name="id" value={c.id} />
              <button type="submit" className="text-sm text-red-400">
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>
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