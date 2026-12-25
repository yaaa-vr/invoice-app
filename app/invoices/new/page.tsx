import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "../../../src/lib/prisma";
import { getDbUser } from "../../../src/lib/user";
import InvoiceForm from "./invoice-form";

async function NewInvoiceContent() {
  const user = await getDbUser();
  const clients = await prisma.client.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="mx-auto grid w-full max-w-3xl gap-4 p-4 md:p-6">
      <div>
        <h1 className="font-display text-4xl">New invoice</h1>
        <p className="mt-1 text-muted">
          Totals update as you type.
        </p>
      </div>
      {clients.length === 0 ? (
        <div className="card">
          <p>You need a client first.</p>
          <Link
            href="/clients"
            className="mt-4 inline-block rounded-full bg-sidebar px-5 py-3 text-sm font-medium text-white"
          >
            Add a client
          </Link>
        </div>
      ) : (
        <InvoiceForm clients={clients} currency={user.currency} />
      )}
    </main>
  );
}

export default function NewInvoicePage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <NewInvoiceContent />
    </Suspense>
  );
}