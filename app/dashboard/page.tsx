import { Suspense } from "react";
import { getDbUser } from "../../src/lib/user";

async function DashboardContent() {
  const user = await getDbUser();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2">Welcome, {user.name ?? user.email}!</p>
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