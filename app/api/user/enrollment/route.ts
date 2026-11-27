import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { enrollments, users } from "@/components/schema";
import { eq, desc } from "drizzle-orm";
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

    const userEnrollments = await db.query.enrollments.findMany({
      where: eq(enrollments.userId, user.id),
      orderBy: [desc(enrollments.enrolledAt)],
      with: {
        course: true,
      },
    });

    const formattedEnrollments = userEnrollments.map((enrollment) => ({
      id: enrollment.id,
      courseId: enrollment.courseId,
      courseTitle: enrollment.course.title,
      courseThumbnail: enrollment.course.thumbnail,
      enrolledAt: enrollment.enrolledAt,
      completedAt: enrollment.completedAt ?? null,
      isCompleted: !!enrollment.completedAt,
    }));

    return NextResponse.json(formattedEnrollments);
  } catch (error) {
    console.error("[USER_ENROLLMENTS_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch enrollments" },
      { status: 500 }
    );
  }
}