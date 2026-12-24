import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { userAchievements } from "./achievements";
import { enrollments } from "./enrollments";
import { progress } from "./progress";
import { certificates } from "./certificates";
import { projectSubmissions } from "./project-submissions";

// Defines the "users" table, storing user profile, authentication and gamification data.
export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull().unique(),
  name: text("name"),
  username: text("username").unique(),
  avatarUrl: text("avatar_url"),

  // Gamification
  points: integer("points").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  currentStreak: integer("current_streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  lastActive: timestamp("last_active", { withTimezone: true }),
});

// A user has many enrollments, progress records and earned achievements.
// (The user_achievements table itself lives in ./achievements.ts.)
export const usersRelations = relations(users, ({ many }) => ({
  enrollments: many(enrollments),
  progress: many(progress),
  userAchievements: many(userAchievements),
  certificates: many(certificates),
  projectSubmissions: many(projectSubmissions),
}));
