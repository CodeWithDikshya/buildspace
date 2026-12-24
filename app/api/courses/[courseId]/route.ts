import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import {
  certificates,
  courses,
  enrollments,
  lessons,
  progress,
} from "@/components/schema";
import { and, asc, eq, inArray } from "drizzle-orm";
import { jsonError, withUser } from "@/lib/api";
import { issueCertificate } from "@/lib/gamification";

// GET /api/courses/:courseId — course details, lessons and the user's progress
export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/courses/[courseId]">
) {
  const { courseId } = await ctx.params;

  return withUser("COURSE_GET", async (user) => {
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
      with: { lessons: { orderBy: [asc(lessons.order)] } },
    });
    if (!course) return jsonError("Course not found", 404);

    const findCertificate = () =>
      db.query.certificates.findFirst({
        where: and(
          eq(certificates.userId, user.id),
          eq(certificates.courseId, courseId)
        ),
      });

    const lessonIds = course.lessons.map((l) => l.id);
    const [enrollment, userProgress, existingCertificate] = await Promise.all([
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
      findCertificate(),
    ]);

    // Finished before certificates were added: issue it now, without a bonus
    let certificate = existingCertificate;
    if (enrollment?.completedAt && !certificate) {
      await issueCertificate(user, course);
      certificate = await findCertificate();
    }

    const enrolled = !!enrollment;
    const completedSet = new Set(userProgress.map((p) => p.lessonId));

    return NextResponse.json({
      ...course,
      enrolled,
      completedAt: enrollment?.completedAt ?? null,
      certificateId: certificate?.id ?? null,
      lessons: course.lessons.map((lesson, index) => {
        // The first lesson is a free preview. The rest need enrollment, and
        // locked lessons are sent without their video or text.
        const locked = !enrolled && index > 0;
        return {
          id: lesson.id,
          title: lesson.title,
          order: lesson.order,
          content: locked ? null : lesson.content,
          videoUrl: locked ? null : lesson.videoUrl,
          completed: completedSet.has(lesson.id),
          locked,
        };
      }),
    });
  });
}
