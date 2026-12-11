import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "./prisma";

export async function getDbUser() {
  const { userId } = await auth.protect();

  // Fast path: the user already exists in our database
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (existing) return existing;

  // First visit only: fetch the profile from Clerk and create the row
  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress ?? "";
  const name =
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
    null;

  return prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, email, name },
  });
}