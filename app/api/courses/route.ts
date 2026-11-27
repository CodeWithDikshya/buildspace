import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { courses, enrollments, progress } from "@/components/schema";
import { and, desc, eq } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";

// GET /api/courses — every course, with the user's enrollment + progress
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const [allCourses, userEnrollments, completed] = await Promise.all([
      db.query.courses.findMany({
        orderBy: [desc(courses.createdAt)],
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

    const enrolledIds = new Set(userEnrollments.map((e) => e.courseId));
    const completedSet = new Set(completed.map((p) => p.lessonId));

    const result = allCourses.map(({ lessons, ...course }) => {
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
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[COURSES_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}
