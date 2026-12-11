"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "../../src/lib/prisma";
import { getDbUser } from "../../src/lib/user";

const clientSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Enter a valid email"),
  address: z.string().trim().optional(),
});

export async function createClient(formData: FormData) {
  const user = await getDbUser();

  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    address: formData.get("address") || undefined,
  });
  if (!parsed.success) return;

  await prisma.client.create({
    data: { ...parsed.data, userId: user.id },
  });
  revalidatePath("/clients");
}

export async function deleteClient(formData: FormData) {
  const user = await getDbUser();

  const id = formData.get("id");
  if (typeof id !== "string") return;

  // Only deletes if the client belongs to the logged-in user
  await prisma.client.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/clients");
}