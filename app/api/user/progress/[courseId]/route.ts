import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { lessons, progress, users } from "@/components/schema";
import { and, eq, inArray, asc } from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;

    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkUser.id),
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const courseLessons = await db.query.lessons.findMany({
      where: eq(lessons.courseId, courseId),
      orderBy: [asc(lessons.order)],
    });

    const lessonIds = courseLessons.map((l) => l.id);

    const userProgress =
      lessonIds.length > 0
        ? await db.query.progress.findMany({
            where: and(
              eq(progress.userId, user.id),
              inArray(progress.lessonId, lessonIds)
            ),
          })
        : [];

    const progressMap = new Map(userProgress.map((p) => [p.lessonId, p]));

    const lessonsWithProgress = courseLessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      order: lesson.order,
      completed: progressMap.get(lesson.id)?.completed ?? false,
      completedAt: progressMap.get(lesson.id)?.completedAt ?? null,
    }));

    const completedCount = lessonsWithProgress.filter((l) => l.completed).length;

    return NextResponse.json({
      courseId,
      totalLessons: courseLessons.length,
      completedLessons: completedCount,
      progress:
        courseLessons.length > 0
          ? Math.round((completedCount / courseLessons.length) * 100)
          : 0,
      lessons: lessonsWithProgress,
    });
  } catch (error) {
    console.error("[COURSE_PROGRESS_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch course progress" },
      { status: 500 }
    );
  }
}