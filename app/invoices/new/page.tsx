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
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-bold">New invoice</h1>
      {clients.length === 0 ? (
        <p className="mt-6">
          You need a client first.{" "}
          <Link href="/clients" className="underline">
            Add a client
          </Link>
        </p>
      ) : (
        <div className="mt-6">
          <InvoiceForm clients={clients} />
        </div>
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