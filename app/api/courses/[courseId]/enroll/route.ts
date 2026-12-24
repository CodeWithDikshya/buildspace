import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import { courses, enrollments } from "@/components/schema";
import { and, eq, isNull } from "drizzle-orm";
import { jsonError, withUser } from "@/lib/api";
import { checkAchievements, updateStreak } from "@/lib/gamification";

type Ctx = RouteContext<"/api/courses/[courseId]/enroll">;

// POST /api/courses/:courseId/enroll — enroll the current user
export async function POST(_req: NextRequest, ctx: Ctx) {
  const { courseId } = await ctx.params;

  return withUser("ENROLL_POST", async (user) => {
    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
    });
    if (!course) return jsonError("Course not found", 404);

    const [enrollment] = await db
      .insert(enrollments)
      .values({ userId: user.id, courseId })
      .onConflictDoNothing()
      .returning();

    await updateStreak(user.id);
    const newAchievements = await checkAchievements(user.id);

    return NextResponse.json(
      { enrolled: true, alreadyEnrolled: !enrollment, newAchievements },
      { status: enrollment ? 201 : 200 }
    );
  });
}

// DELETE /api/courses/:courseId/enroll — leave a course that isn't finished
export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { courseId } = await ctx.params;

  return withUser("ENROLL_DELETE", async (user) => {
    const mine = and(
      eq(enrollments.userId, user.id),
      eq(enrollments.courseId, courseId)
    );
    const removed = await db
      .delete(enrollments)
      .where(and(mine, isNull(enrollments.completedAt)))
      .returning({ id: enrollments.id });

    if (removed.length === 0) {
      const finished = await db.query.enrollments.findFirst({ where: mine });
      if (finished) {
        return jsonError("You've finished this course, so you can't leave it", 409);
      }
    }
    return NextResponse.json({ enrolled: false });
  });
}
