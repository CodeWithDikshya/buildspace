import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import { courses, enrollments, lessons, progress } from "@/components/schema";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";

// GET /api/courses/:courseId — course details, lessons and the user's progress
export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/courses/[courseId]">
) {
  try {
    const { courseId } = await ctx.params;

    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
      with: { lessons: { orderBy: [asc(lessons.order)] } },
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const lessonIds = course.lessons.map((l) => l.id);

    const [enrollment, userProgress] = await Promise.all([
      db.query.enrollments.findFirst({
        where: and(
          eq(enrollments.userId, user.id),
          eq(enrollments.courseId, courseId)
        ),
      }),
      lessonIds.length > 0
        ? db.query.progress.findMany({
            where: and(
              eq(progress.userId, user.id),
              inArray(progress.lessonId, lessonIds),
              eq(progress.completed, true)
            ),
          })
        : Promise.resolve([]),
    ]);

    const completedSet = new Set(userProgress.map((p) => p.lessonId));

    return NextResponse.json({
      ...course,
      enrolled: !!enrollment,
      completedAt: enrollment?.completedAt ?? null,
      lessons: course.lessons.map((lesson) => ({
        ...lesson,
        completed: completedSet.has(lesson.id),
      })),
    });
  } catch (error) {
    console.error("[COURSE_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch course" },
      { status: 500 }
    );
  }
}
