import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import {
  enrollments,
  progress,
  userAchievements,
  users,
} from "@/components/schema";
import { and, count, desc, eq, isNotNull } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";
import {
  calculateLevel,
  calculateLevelProgress,
  calculateNextLevelPoints,
  getActiveStreak,
} from "@/lib/gamification";

// GET /api/user/stat — everything the dashboard + header need
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const [[enrolled], [completedCourses], [achievementsCount], recent] =
      await Promise.all([
        db
          .select({ n: count() })
          .from(enrollments)
          .where(eq(enrollments.userId, user.id)),
        db
          .select({ n: count() })
          .from(enrollments)
          .where(
            and(
              eq(enrollments.userId, user.id),
              isNotNull(enrollments.completedAt)
            )
          ),
        db
          .select({ n: count() })
          .from(userAchievements)
          .where(eq(userAchievements.userId, user.id)),
        db.query.progress.findMany({
          where: and(
            eq(progress.userId, user.id),
            eq(progress.completed, true)
          ),
          orderBy: [desc(progress.completedAt)],
          with: { lesson: { with: { course: true } } },
        }),
      ]);

    const points = user.points;
    const level = calculateLevel(points);

    // Keep the stored level up to date
    if (user.level !== level) {
      await db.update(users).set({ level }).where(eq(users.id, user.id));
    }

    return NextResponse.json({
      username: user.username ?? user.name ?? "Learner",
      totalXp: points,
      points,
      level,
      nextLevelPoints: calculateNextLevelPoints(level),
      levelProgress: calculateLevelProgress(points),
      currentStreak: getActiveStreak(user),
      longestStreak: user.longestStreak,
      coursesEnrolled: enrolled?.n ?? 0,
      coursesCompleted: completedCourses?.n ?? 0,
      lessonsCompleted: recent.length,
      achievementsCount: achievementsCount?.n ?? 0,
      recentActivity: recent.slice(0, 5).map((p) => ({
        id: p.id,
        lessonTitle: p.lesson.title,
        courseTitle: p.lesson.course.title,
        courseId: p.lesson.courseId,
        completedAt: p.completedAt,
      })),
    });
  } catch (error) {
    console.error("[USER_STATS]", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
