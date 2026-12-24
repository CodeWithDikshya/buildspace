import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { users } from "@/components/schema";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq, ne } from "drizzle-orm";
import { jsonError, withUser } from "@/lib/api";
import { profileFromClerk } from "@/lib/user";

// POST /api/user/stat/sync — copy the latest name, email, username and
// avatar from Clerk, so profile edits show up in the app.
export async function POST() {
  return withUser("USER_SYNC", async (user) => {
    const clerkUser = await currentUser();
    if (!clerkUser) return jsonError("Please sign in to continue", 401);

    const { name, email, avatarUrl } = profileFromClerk(clerkUser);
    const username = clerkUser.username ?? user.username;

    // Email and username are unique. Keep the old value if someone has the new one.
    const taken = async (column: typeof users.email | typeof users.username, value: string) =>
      !!(await db.query.users.findFirst({
        where: and(eq(column, value), ne(users.id, user.id)),
      }));

    await db
      .update(users)
      .set({
        name,
        avatarUrl,
        email: (await taken(users.email, email)) ? user.email : email,
        username:
          username && (await taken(users.username, username))
            ? user.username
            : username,
      })
      .where(eq(users.id, user.id));

    return NextResponse.json({ synced: true });
  });
}
