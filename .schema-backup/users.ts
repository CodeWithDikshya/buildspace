import { pgTable, text, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { achievements } from "./achievements";
// Define the "users" table,storing user profile, authentication and gamification data.
export const users = pgTable("users",
    {
        id:text("id")
        .primaryKey()
        .default(sql`gen_random_uuid()::text`),
        clerkId:text("clerk_id").notNull().unique(),
        email:text("email").notNull().unique(),
        name:text("name"),
        username:text("username").unique(),
        avatarUrl:text("avatar_url"),

        //Gamification 
      points:integer("points").default(0).notNull(),
      level:integer("level").default(1).notNull(),
      currentStreak: integer("current_streak").default(0).notNull(),
      longestStreak: integer("longest_streak").default(0).notNull(),
      lastActive:timestamp("last_active" , {
        withTimezone: true,
      }),
    });
    // USER ACHIEVEMENTS TABLE 
    export const userAchievements=pgTable(
        "user_achievements",
        {
            id: text("id")
            .primaryKey()
            .default(sql`gen_random_uuid()::text`),

            userId: text("user_id")
            .notNull()
            .references(()=>users.id,{ onDelete:"cascade" }),

            achievementId:text("achievement_id")
            .notNull()
            .references(()=>achievements.id,{onDelete:"cascade"}),

            earnedAt:timestamp("earned_at").
            withTimezone:true,
        }
            .defaultNow().notNull(),
         (table)=>{
                return{
                    uniqueUserAchievement:uniqueIndex("unique_user_achievement_idx")
                    .on(table.userId, table.achievementId),
                }
            }
        );