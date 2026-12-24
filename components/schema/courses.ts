import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { lessons } from "./lesson";
import { enrollments } from "./enrollments";

// Defines the "courses" table, storing course details like title,
// description, thumbnail, duration, points and timestamps.
export const courses = pgTable("courses", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  title: text("title").notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  duration: integer("duration").notNull(),
  points: integer("points").default(100).notNull(),
  difficulty: text("difficulty").default("beginner").notNull(), // beginner | intermediate | advanced
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// A course has many lessons and many enrollments.
export const coursesRelations = relations(courses, ({ many }) => ({
  lessons: many(lessons),
  enrollments: many(enrollments),
}));
