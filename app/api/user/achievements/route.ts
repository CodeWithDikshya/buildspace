import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { achievements, userAchievements } from "@/components/schema";
import { asc, eq } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";
import { checkAchievements } from "@/lib/gamification";

// GET /api/user/achievements — all achievements, marked earned / locked
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    // Seeds the built-in achievements and awards any the user qualifies for
    await checkAchievements(user.id);

    const [all, earned] = await Promise.all([
      db.query.achievements.findMany({ orderBy: [asc(achievements.points)] }),
      db.query.userAchievements.findMany({
        where: eq(userAchievements.userId, user.id),
      }),
    ]);

    const earnedMap = new Map(earned.map((e) => [e.achievementId, e.earnedAt]));

    return NextResponse.json(
      all.map((a) => ({
        ...a,
        earned: earnedMap.has(a.id),
        earnedAt: earnedMap.get(a.id) ?? null,
      }))
    );
  } catch (error) {
    console.error("[ACHIEVEMENTS_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch achievements" },
      { status: 500 }
    );
  }
}
