import { pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./users";

// A learner's solution to one of the projects in content/projects.ts.
export const projectSubmissions = pgTable(
  "project_submissions",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectSlug: text("project_slug").notNull(),
    repoUrl: text("repo_url").notNull(),
    liveUrl: text("live_url"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("unique_submission_idx").on(table.userId, table.projectSlug),
  ]
);

export const projectSubmissionsRelations = relations(
  projectSubmissions,
  ({ one }) => ({
    user: one(users, {
      fields: [projectSubmissions.userId],
      references: [users.id],
    }),
  })
);
