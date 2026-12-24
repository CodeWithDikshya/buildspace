import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { courses, enrollments, lessons, progress } from "@/components/schema";
import { and, eq, inArray } from "drizzle-orm";
import { jsonError, readJson, withUser } from "@/lib/api";
import {
  POINTS_PER_LESSON,
  awardPoints,
  checkAchievements,
  completeCourse,
  updateStreak,
} from "@/lib/gamification";

// GET: all of the user's lesson progress
export async function GET() {
  return withUser("PROGRESS_GET", async (user) => {
    const userProgress = await db.query.progress.findMany({
      where: eq(progress.userId, user.id),
      with: { lesson: true },
    });

    return NextResponse.json(
      userProgress.map((p) => ({
        id: p.id,
        lessonId: p.lessonId,
        lessonTitle: p.lesson.title,
        courseId: p.lesson.courseId,
        completed: p.completed,
        completedAt: p.completedAt,
      }))
    );
  });
}

// POST: mark a lesson complete → body: { lessonId: string }
export async function POST(req: Request) {
  return withUser("PROGRESS_POST", async (user) => {
    const body = (await readJson(req)) as { lessonId?: unknown } | null;
    const lessonId = body?.lessonId;
    if (typeof lessonId !== "string" || !lessonId) {
      return jsonError("lessonId is required", 400);
    }

    const lesson = await db.query.lessons.findFirst({
      where: eq(lessons.id, lessonId),
    });
    if (!lesson) return jsonError("Lesson not found", 404);

    const enrollment = await db.query.enrollments.findFirst({
      where: and(
        eq(enrollments.userId, user.id),
        eq(enrollments.courseId, lesson.courseId)
      ),
    });
    if (!enrollment) return jsonError("Enroll in this course first", 403);

    // Insert, or flip an existing row to completed. Only award XP
    // when the row actually changed, so double-clicks don't double-award.
    const now = new Date();
    const [inserted] = await db
      .insert(progress)
      .values({ userId: user.id, lessonId, completed: true, completedAt: now })
      .onConflictDoNothing()
      .returning();
    const updated = inserted
      ? []
      : await db
          .update(progress)
          .set({ completed: true, completedAt: now })
          .where(
            and(
              eq(progress.userId, user.id),
              eq(progress.lessonId, lessonId),
              eq(progress.completed, false)
            )
          )
          .returning();
    const newlyCompleted = !!inserted || updated.length > 0;

    let pointsAwarded = 0;
    if (newlyCompleted) {
      pointsAwarded += POINTS_PER_LESSON;
      await awardPoints(user.id, POINTS_PER_LESSON);
    }

    // Is every lesson in the course now complete?
    const courseLessons = await db.query.lessons.findMany({
      where: eq(lessons.courseId, lesson.courseId),
      columns: { id: true },
    });
    const done = await db.query.progress.findMany({
      where: and(
        eq(progress.userId, user.id),
        eq(progress.completed, true),
        inArray(
          progress.lessonId,
          courseLessons.map((l) => l.id)
        )
      ),
      columns: { id: true },
    });
    const allDone = done.length === courseLessons.length;

    if (allDone && !enrollment.completedAt) {
      const course = await db.query.courses.findFirst({
        where: eq(courses.id, lesson.courseId),
      });
      if (course) pointsAwarded += await completeCourse(user, course);
    }

    const streak = await updateStreak(user.id);
    const newAchievements = await checkAchievements(user.id);

    return NextResponse.json({
      completedLessons: done.length,
      totalLessons: courseLessons.length,
      progress: Math.round((done.length / courseLessons.length) * 100),
      // True only for the request that finished the course
      courseCompleted: allDone && !enrollment.completedAt,
      pointsAwarded,
      streak,
      newAchievements,
    });
  });
}
