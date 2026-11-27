import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { enrollments, progress, users } from "@/components/schema";
import { and, eq, inArray } from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";

export async function GET() {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkUser.id),
    });

    if (!user) {
      return NextResponse.json([]);
    }

    // Get the user's enrollments along with each course and its lessons
    const userEnrollments = await db.query.enrollments.findMany({
      where: eq(enrollments.userId, user.id),
      with: {
        course: {
          with: {
            lessons: true,
          },
        },
      },
    });

    if (userEnrollments.length === 0) {
      return NextResponse.json([]);
    }

    // Collect every lesson ID across the enrolled courses
    const lessonIds = userEnrollments.flatMap((e) =>
      e.course.lessons.map((l) => l.id)
    );

    // Find which of those lessons the user has completed
    const completed =
      lessonIds.length > 0
        ? await db.query.progress.findMany({
            where: and(
              eq(progress.userId, user.id),
              inArray(progress.lessonId, lessonIds),
              eq(progress.completed, true)
            ),
          })
        : [];

    const completedSet = new Set(completed.map((p) => p.lessonId));

    const formattedCourses = userEnrollments.map(({ course, enrolledAt }) => {
      const totalLessons = course.lessons.length;
      const completedLessons = course.lessons.filter((l) =>
        completedSet.has(l.id)
      ).length;

      return {
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        duration: course.duration,
        points: course.points,
        totalLessons,
        completedLessons,
        enrolled: true,
        enrolledAt,
        progress:
          totalLessons > 0
            ? Math.round((completedLessons / totalLessons) * 100)
            : 0,
      };
    });

    return NextResponse.json(formattedCourses);
  } catch (error) {
    console.error("[USER_COURSES_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch user courses" },
      { status: 500 }
    );
  }
}