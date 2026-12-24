import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "@/components/schema/drizzle";
import { courses, lessons } from "@/components/schema";
import { STARTER_COURSES } from "./courses";

// Adds the starter courses. Safe to run again: a course that already exists
// is skipped, and nothing is changed or deleted.
async function seed() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Copy .env.example to .env first.");
  }

  for (const { lessons: content, ...course } of STARTER_COURSES) {
    const existing = await db.query.courses.findFirst({
      where: eq(courses.title, course.title),
    });
    if (existing) {
      console.log(`Skipped, already there: ${course.title}`);
      continue;
    }
    // Both inserts or neither, so a failure can't leave a course without lessons
    await db.transaction(async (tx) => {
      const [created] = await tx.insert(courses).values(course).returning();
      await tx.insert(lessons).values(
        content.map((lesson, index) => ({
          ...lesson,
          courseId: created.id,
          order: index + 1,
        }))
      );
    });
    console.log(`Added: ${course.title} (${content.length} lessons)`);
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
