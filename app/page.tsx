import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { SignInButton, SignUpButton } from "@clerk/nextjs";

async function RedirectIfSignedIn() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");
  return null;
}

const features = [
  {
    title: "Clients in one place",
    text: "Save each client once, then pick them whenever you create an invoice.",
  },
  {
    title: "Invoices and PDFs",
    text: "Add line items, tax and discounts, watch the total update live, and download a clean PDF.",
  },
  {
    title: "Know what’s paid",
    text: "Track drafts, sent, paid and overdue invoices from a single dashboard.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 md:py-20">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <section className="card flex flex-col items-start gap-5 !p-8 md:!p-14">
        <p className="rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent">
          Invoicing for freelancers
        </p>
        <h1 className="font-display text-5xl leading-tight md:text-7xl">
          Invoicing,
          <br />
          without the busywork.
        </h1>
        <p className="max-w-xl text-lg text-muted">
          Create professional invoices, keep track of your clients, and see
          exactly who has paid and who hasn’t.
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <SignUpButton>
            <button className="btn btn-primary rounded-full px-6 py-3 text-sm font-medium">
              Get started free
            </button>
          </SignUpButton>
          <SignInButton>
            <button className="btn btn-outline rounded-full px-6 py-3 text-sm font-medium">
              Sign in
            </button>
          </SignInButton>
        </div>
      </section>

      <section className="mt-4 grid gap-4 md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card">
            <p className="font-display text-xl">{f.title}</p>
            <p className="mt-2 text-sm text-muted">{f.text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}