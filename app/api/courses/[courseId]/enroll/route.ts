import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import { courses, enrollments } from "@/components/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser, unauthorized } from "@/lib/user";
import { checkAchievements, updateStreak } from "@/lib/gamification";

type Ctx = RouteContext<"/api/courses/[courseId]/enroll">;

// POST /api/courses/:courseId/enroll — enroll the current user
export async function POST(_req: NextRequest, ctx: Ctx) {
  try {
    const { courseId } = await ctx.params;
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const course = await db.query.courses.findFirst({
      where: eq(courses.id, courseId),
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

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
  } catch (error) {
    console.error("[ENROLL_POST]", error);
    return NextResponse.json({ error: "Failed to enroll" }, { status: 500 });
  }
}

// DELETE /api/courses/:courseId/enroll — unenroll the current user
export async function DELETE(_req: NextRequest, ctx: Ctx) {
  try {
    const { courseId } = await ctx.params;
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    await db
      .delete(enrollments)
      .where(
        and(eq(enrollments.userId, user.id), eq(enrollments.courseId, courseId))
      );

    return NextResponse.json({ enrolled: false });
  } catch (error) {
    console.error("[ENROLL_DELETE]", error);
    return NextResponse.json({ error: "Failed to unenroll" }, { status: 500 });
  }
}
