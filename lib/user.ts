import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/components/schema/drizzle";
import { users } from "@/components/schema";
import { eq } from "drizzle-orm";

export type CurrentUser = typeof users.$inferSelect;

type ClerkUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

/** Name, email and avatar as Clerk has them now. */
export function profileFromClerk(clerkUser: ClerkUser) {
  const email =
    clerkUser.primaryEmailAddress?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    // The email column is required and unique, so fall back to something unique
    `${clerkUser.id}@no-email.local`;
  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    clerkUser.username ||
    email.split("@")[0] ||
    "Learner";
  return { email, name, avatarUrl: clerkUser.imageUrl };
}

/**
 * Returns the signed-in user's row from our database,
 * creating it on first visit. Returns null when signed out.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const byClerkId = () =>
    db.query.users.findFirst({ where: eq(users.clerkId, clerkUser.id) });

  const existing = await byClerkId();
  if (existing) return existing;

  const profile = profileFromClerk(clerkUser);
  const [created] = await db
    .insert(users)
    .values({ clerkId: clerkUser.id, ...profile })
    .onConflictDoNothing()
    .returning();
  if (created) return created;

  // Another request may have created the row at the same moment.
  const raced = await byClerkId();
  if (raced) return raced;

  // Otherwise the email is taken: the same person came back with a new Clerk
  // account (for example after moving from test to live keys). Re-link the old
  // row, but only when Clerk has verified that they own the email.
  if (clerkUser.primaryEmailAddress?.verification?.status === "verified") {
    const [relinked] = await db
      .update(users)
      .set({ clerkId: clerkUser.id })
      .where(eq(users.email, profile.email))
      .returning();
    if (relinked) return relinked;
  }
  throw new Error("This email already belongs to another account");
}
