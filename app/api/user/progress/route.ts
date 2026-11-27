import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { courses, enrollments, lessons, progress } from "@/components/schema";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";
import {
  POINTS_PER_LESSON,
  awardPoints,
  checkAchievements,
  updateStreak,
} from "@/lib/gamification";

// GET: all of the user's lesson progress
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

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
  } catch (error) {
    console.error("[PROGRESS_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch progress" },
      { status: 500 }
    );
  }
}

// POST: mark a lesson complete → body: { lessonId: string }
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const { lessonId } = await req.json();
    if (!lessonId) {
      return NextResponse.json(
        { error: "lessonId is required" },
        { status: 400 }
      );
    }

    const lesson = await db.query.lessons.findFirst({
      where: eq(lessons.id, lessonId),
    });
    if (!lesson) {
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const enrollment = await db.query.enrollments.findFirst({
      where: and(
        eq(enrollments.userId, user.id),
        eq(enrollments.courseId, lesson.courseId)
      ),
    });
    if (!enrollment) {
      return NextResponse.json(
        { error: "Not enrolled in this course" },
        { status: 403 }
      );
    }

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
    const completedCount = done.length;
    const courseCompleted =
      courseLessons.length > 0 && completedCount === courseLessons.length;

    if (courseCompleted) {
      // Only the request that flips completedAt from null awards the bonus
      const flipped = await db
        .update(enrollments)
        .set({ completed: true, completedAt: now })
        .where(
          and(eq(enrollments.id, enrollment.id), isNull(enrollments.completedAt))
        )
        .returning();

      if (flipped.length > 0) {
        const course = await db.query.courses.findFirst({
          where: eq(courses.id, lesson.courseId),
        });
        const bonus = course?.points ?? 0;
        pointsAwarded += bonus;
        await awardPoints(user.id, bonus);
      }
    }

    const streak = await updateStreak(user.id);
    const newAchievements = await checkAchievements(user.id);

    return NextResponse.json({
      message: newlyCompleted
        ? "Lesson marked as complete"
        : "Lesson already completed",
      completedLessons: completedCount,
      totalLessons: courseLessons.length,
      progress: Math.round((completedCount / courseLessons.length) * 100),
      courseCompleted,
      pointsAwarded,
      streak,
      newAchievements,
    });
  } catch (error) {
    console.error("[PROGRESS_POST]", error);
    return NextResponse.json(
      { error: "Failed to update progress" },
      { status: 500 }
    );
  }
}
