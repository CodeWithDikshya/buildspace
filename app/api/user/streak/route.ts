import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { progress } from "@/components/schema";
import { and, eq, gte } from "drizzle-orm";
import { withUser } from "@/lib/api";
import { getActiveStreak, toDateKey } from "@/lib/levels";

// GET /api/user/streak — current streak + the last 7 days of lessons.
// Streaks only grow when the user enrolls, finishes a lesson or submits a project.
export async function GET() {
  return withUser("STREAK_GET", async (user) => {
    const weekAgo = new Date();
    weekAgo.setUTCDate(weekAgo.getUTCDate() - 6);
    weekAgo.setUTCHours(0, 0, 0, 0);

    const recent = await db.query.progress.findMany({
      where: and(
        eq(progress.userId, user.id),
        eq(progress.completed, true),
        gte(progress.completedAt, weekAgo)
      ),
      columns: { completedAt: true },
    });

    const activeDays = new Set(
      recent.flatMap((p) => (p.completedAt ? [toDateKey(p.completedAt)] : []))
    );
    if (user.lastActive) activeDays.add(toDateKey(user.lastActive));

    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekAgo);
      d.setUTCDate(weekAgo.getUTCDate() + i);
      const key = toDateKey(d);
      return {
        date: key,
        day: d.toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }),
        active: activeDays.has(key),
      };
    });

    return NextResponse.json({
      currentStreak: getActiveStreak(user),
      longestStreak: user.longestStreak,
      activeToday: activeDays.has(toDateKey()),
      week,
    });
  });
}
