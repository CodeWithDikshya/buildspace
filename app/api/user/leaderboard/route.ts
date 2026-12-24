import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import { users } from "@/components/schema";
import { count, desc, gt } from "drizzle-orm";
import { withUser } from "@/lib/api";
import { getActiveStreak, rankByPoints } from "@/lib/levels";

// GET /api/user/leaderboard?limit=50
export async function GET(req: NextRequest) {
  return withUser("LEADERBOARD_GET", async (me) => {
    const requested = Number(req.nextUrl.searchParams.get("limit")) || 50;
    const limit = Math.min(Math.max(Math.trunc(requested), 1), 100);

    const [topUsers, [ahead]] = await Promise.all([
      db.query.users.findMany({
        orderBy: [desc(users.points), users.id],
        limit,
      }),
      // The current user's own rank, even if they're not in the top list
      db.select({ n: count() }).from(users).where(gt(users.points, me.points)),
    ]);

    return NextResponse.json({
      entries: rankByPoints(topUsers).map((u) => ({
        id: u.id,
        name: u.name,
        username: u.username,
        avatarUrl: u.avatarUrl,
        points: u.points,
        level: u.level,
        currentStreak: getActiveStreak(u),
        rank: u.rank,
        isMe: u.id === me.id,
      })),
      userRank: (ahead?.n ?? 0) + 1,
      userPoints: me.points,
      userLevel: me.level,
      userStreak: getActiveStreak(me),
    });
  });
}
