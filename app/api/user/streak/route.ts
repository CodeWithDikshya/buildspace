import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { progress } from "@/components/schema";
import { and, eq, gte } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";
import { getActiveStreak, toDateKey, updateStreak } from "@/lib/gamification";

// GET: current streak + last 7 days of activity
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const weekAgo = new Date();
    weekAgo.setUTCDate(weekAgo.getUTCDate() - 6);
    weekAgo.setUTCHours(0, 0, 0, 0);

    const recent = await db.query.progress.findMany({
      where: and(
        eq(progress.userId, user.id),
        eq(progress.completed, true),
        gte(progress.completedAt, weekAgo)
      ),
    });

    const activeDays = new Set(
      recent
        .filter((p) => p.completedAt)
        .map((p) => toDateKey(new Date(p.completedAt!)))
    );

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
      lastActive: user.lastActive,
      activeToday: user.lastActive
        ? toDateKey(user.lastActive) === toDateKey()
        : false,
      week,
    });
  } catch (error) {
    console.error("[STREAK_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch streak" },
      { status: 500 }
    );
  }
}

// POST: record activity for today
export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const result = await updateStreak(user.id);

    return NextResponse.json({
      ...result,
      message: result.increased
        ? `🔥 ${result.currentStreak}-day streak!`
        : "Already counted today",
    });
  } catch (error) {
    console.error("[STREAK_POST]", error);
    return NextResponse.json(
      { error: "Failed to update streak" },
      { status: 500 }
    );
  }
}
