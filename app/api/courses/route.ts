import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { courses, enrollments, progress } from "@/components/schema";
import { and, asc, eq } from "drizzle-orm";
import { withUser } from "@/lib/api";

const DIFFICULTY_ORDER = ["beginner", "intermediate", "advanced"];

// GET /api/courses — every course, easiest first, with the user's enrollment + progress
export async function GET() {
  return withUser("COURSES_GET", async (user) => {
    const [allCourses, userEnrollments, completed] = await Promise.all([
      db.query.courses.findMany({
        orderBy: [asc(courses.createdAt)],
        with: { lessons: { columns: { id: true } } },
      }),
      db.query.enrollments.findMany({
        where: eq(enrollments.userId, user.id),
      }),
      db.query.progress.findMany({
        where: and(eq(progress.userId, user.id), eq(progress.completed, true)),
        columns: { lessonId: true },
      }),
    ]);

    allCourses.sort(
      (a, b) =>
        DIFFICULTY_ORDER.indexOf(a.difficulty) -
        DIFFICULTY_ORDER.indexOf(b.difficulty)
    );

    const enrolledIds = new Set(userEnrollments.map((e) => e.courseId));
    const completedSet = new Set(completed.map((p) => p.lessonId));

    return NextResponse.json(
      allCourses.map(({ lessons, ...course }) => {
        const totalLessons = lessons.length;
        const completedLessons = lessons.filter((l) =>
          completedSet.has(l.id)
        ).length;
        const enrolled = enrolledIds.has(course.id);

        return {
          ...course,
          totalLessons,
          completedLessons,
          enrolled,
          progress:
            enrolled && totalLessons > 0
              ? Math.round((completedLessons / totalLessons) * 100)
              : 0,
        };
      })
    );
  });
}
