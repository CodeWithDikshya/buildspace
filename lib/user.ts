import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/components/schema/drizzle";
import { users } from "@/components/schema";
import { eq } from "drizzle-orm";

/**
 * Returns the signed-in user's row from our database,
 * creating it on first visit. Returns null when signed out.
 */
export async function getCurrentUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const existing = await db.query.users.findFirst({
    where: eq(users.clerkId, clerkUser.id),
  });
  if (existing) return existing;

  const email = clerkUser.emailAddresses[0]?.emailAddress ?? "";
  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    clerkUser.username ||
    email.split("@")[0] ||
    "Learner";

  const [created] = await db
    .insert(users)
    .values({
      clerkId: clerkUser.id,
      email,
      name,
      username: clerkUser.username ?? null,
      avatarUrl: clerkUser.imageUrl,
    })
    .onConflictDoNothing({ target: users.clerkId })
    .returning();

  // Another request may have created the row at the same moment.
  return (
    created ??
    (await db.query.users.findFirst({
      where: eq(users.clerkId, clerkUser.id),
    }))!
  );
}

export function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}
