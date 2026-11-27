import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { users } from "@/components/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";

// POST /api/user/stat/sync — create the DB user if needed and copy
// the latest profile details (name, email, avatar) from Clerk.
export async function POST() {
  try {
    const clerkUser = await currentUser();
    const user = await getCurrentUser();
    if (!clerkUser || !user) return unauthorized();

    const email = clerkUser.emailAddresses[0]?.emailAddress ?? user.email;
    const name =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
      user.name;

    const [updated] = await db
      .update(users)
      .set({
        email,
        name,
        username: clerkUser.username ?? user.username,
        avatarUrl: clerkUser.imageUrl,
      })
      .where(eq(users.id, user.id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("[USER_SYNC]", error);
    return NextResponse.json({ error: "Failed to sync user" }, { status: 500 });
  }
}
