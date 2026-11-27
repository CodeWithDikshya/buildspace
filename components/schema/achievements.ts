import { pgTable, text, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./users";

// Defines the "achievements" table, storing achievement details
// like name, description, icon, points and criteria.
export const achievements = pgTable("achievements", {
  id: text("id")
    .primaryKey()
    .default(sql`gen_random_uuid()::text`),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  icon: text("icon"),
  points: integer("points").default(0).notNull(),
  criteria: text("criteria"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Defines the "user_achievements" table, linking users to the achievements they've earned.
export const userAchievements = pgTable(
  "user_achievements",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    achievementId: text("achievement_id")
      .notNull()
      .references(() => achievements.id, { onDelete: "cascade" }),
    earnedAt: timestamp("earned_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("unique_user_achievement_idx").on(table.userId, table.achievementId),
  ]
);

// An achievement can be earned by many users.
export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

// Sets up the relations: a user achievement links to one user and one achievement.
export const userAchievementsRelations = relations(
  userAchievements,
  ({ one }) => ({
    user: one(users, {
      fields: [userAchievements.userId],
      references: [users.id],
    }),
    achievement: one(achievements, {
      fields: [userAchievements.achievementId],
      references: [achievements.id],
    }),
  })
);