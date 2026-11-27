import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import { users } from "@/components/schema";
import { count, desc, gt } from "drizzle-orm";
import { getCurrentUser } from "@/lib/user";
import { getActiveStreak } from "@/lib/gamification";

// GET /api/user/leaderboard?limit=50
export async function GET(req: NextRequest) {
  try {
    const limit = Math.min(
      Number(req.nextUrl.searchParams.get("limit")) || 50,
      100
    );

    const topUsers = await db.query.users.findMany({
      orderBy: [desc(users.points), users.id],
      limit,
    });

    const entries = topUsers.map((u, index) => ({
      id: u.id,
      name: u.name,
      username: u.username,
      avatarUrl: u.avatarUrl,
      points: u.points,
      level: u.level,
      currentStreak: getActiveStreak(u),
      rank: index + 1,
    }));

    // Current user's own rank (even if they're not in the top list)
    const me = await getCurrentUser();
    let userRank: number | null = null;
    if (me) {
      const [ahead] = await db
        .select({ n: count() })
        .from(users)
        .where(gt(users.points, me.points));
      userRank = (ahead?.n ?? 0) + 1;
    }

    return NextResponse.json({
      entries,
      userRank,
      userPoints: me?.points ?? 0,
      userLevel: me?.level ?? 1,
      userStreak: me ? getActiveStreak(me) : 0,
    });
  } catch (error) {
    console.error("[LEADERBOARD_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
