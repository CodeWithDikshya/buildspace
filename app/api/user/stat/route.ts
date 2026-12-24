import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import {
  enrollments,
  progress,
  projectSubmissions,
  userAchievements,
} from "@/components/schema";
import { and, count, desc, eq, isNotNull } from "drizzle-orm";
import { withUser } from "@/lib/api";
import {
  calculateLevel,
  calculateLevelProgress,
  calculateNextLevelPoints,
  getActiveStreak,
} from "@/lib/levels";

// GET /api/user/stat — everything the dashboard + header need
export async function GET() {
  return withUser("USER_STATS", async (user) => {
    const completedLessons = and(
      eq(progress.userId, user.id),
      eq(progress.completed, true)
    );

    const [
      [enrolled],
      [completedCourses],
      [achievementsCount],
      [projects],
      [lessonsDone],
      recent,
    ] = await Promise.all([
      db
        .select({ n: count() })
        .from(enrollments)
        .where(eq(enrollments.userId, user.id)),
      db
        .select({ n: count() })
        .from(enrollments)
        .where(
          and(eq(enrollments.userId, user.id), isNotNull(enrollments.completedAt))
        ),
      db
        .select({ n: count() })
        .from(userAchievements)
        .where(eq(userAchievements.userId, user.id)),
      db
        .select({ n: count() })
        .from(projectSubmissions)
        .where(eq(projectSubmissions.userId, user.id)),
      db.select({ n: count() }).from(progress).where(completedLessons),
      db.query.progress.findMany({
        where: completedLessons,
        orderBy: [desc(progress.completedAt)],
        limit: 5,
        with: { lesson: { with: { course: true } } },
      }),
    ]);

    const level = calculateLevel(user.points);

    return NextResponse.json({
      totalXp: user.points,
      level,
      nextLevelPoints: calculateNextLevelPoints(level),
      levelProgress: calculateLevelProgress(user.points),
      currentStreak: getActiveStreak(user),
      longestStreak: user.longestStreak,
      coursesEnrolled: enrolled?.n ?? 0,
      coursesCompleted: completedCourses?.n ?? 0,
      lessonsCompleted: lessonsDone?.n ?? 0,
      achievementsCount: achievementsCount?.n ?? 0,
      projectsSubmitted: projects?.n ?? 0,
      recentActivity: recent.map((p) => ({
        id: p.id,
        lessonTitle: p.lesson.title,
        courseTitle: p.lesson.course.title,
        courseId: p.lesson.courseId,
        completedAt: p.completedAt,
      })),
    });
  });
}
