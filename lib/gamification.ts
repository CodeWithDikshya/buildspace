import { db } from "@/components/schema/drizzle";
import {
  achievements,
  enrollments,
  progress,
  userAchievements,
  users,
} from "@/components/schema";
import { and, count, eq, isNotNull, sql } from "drizzle-orm";

// ---------- Levels ----------

export const POINTS_PER_LEVEL = 100;
export const POINTS_PER_LESSON = 10;

export function calculateLevel(points: number): number {
  return Math.floor(points / POINTS_PER_LEVEL) + 1;
}

export function calculateNextLevelPoints(level: number): number {
  return level * POINTS_PER_LEVEL;
}

export function calculateLevelProgress(points: number): number {
  const level = calculateLevel(points);
  const start = (level - 1) * POINTS_PER_LEVEL;
  return Math.round(((points - start) / POINTS_PER_LEVEL) * 100);
}

// ---------- Streaks ----------

export function toDateKey(date: Date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  return Math.round(
    (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000
  );
}

/** Streak to display: resets to 0 if the user missed more than a day. */
export function getActiveStreak(user: {
  currentStreak: number;
  lastActive: Date | null;
}) {
  if (!user.lastActive) return 0;
  const gap = daysBetween(toDateKey(user.lastActive), toDateKey());
  return gap <= 1 ? user.currentStreak : 0;
}

/** Record activity for today and bump the streak if this is a new day. */
export async function updateStreak(userId: string) {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!user) throw new Error("User not found");

  const today = toDateKey();
  const last = user.lastActive ? toDateKey(user.lastActive) : null;

  if (last === today) {
    return {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      increased: false,
    };
  }

  const currentStreak =
    last && daysBetween(last, today) === 1 ? user.currentStreak + 1 : 1;
  const longestStreak = Math.max(currentStreak, user.longestStreak);

  await db
    .update(users)
    .set({ currentStreak, longestStreak, lastActive: new Date() })
    .where(eq(users.id, userId));

  return { currentStreak, longestStreak, increased: true };
}

/** Add points to a user and keep their stored level in sync. */
export async function awardPoints(userId: string, amount: number) {
  if (amount <= 0) return;
  const [updated] = await db
    .update(users)
    .set({ points: sql`${users.points} + ${amount}` })
    .where(eq(users.id, userId))
    .returning({ points: users.points });

  if (updated) {
    await db
      .update(users)
      .set({ level: calculateLevel(updated.points) })
      .where(eq(users.id, userId));
  }
}

// ---------- Achievements ----------

type UserCounts = {
  lessonsCompleted: number;
  coursesCompleted: number;
  coursesEnrolled: number;
  longestStreak: number;
  points: number;
};

type AchievementDef = {
  name: string;
  description: string;
  icon: string; // lucide icon name, mapped on the achievements page
  points: number;
  criteria: string;
  check: (c: UserCounts) => boolean;
};

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  {
    name: "First Steps",
    description: "Enroll in your first course",
    icon: "rocket",
    points: 10,
    criteria: "enroll_1",
    check: (c) => c.coursesEnrolled >= 1,
  },
  {
    name: "Quick Learner",
    description: "Complete your first lesson",
    icon: "book-open",
    points: 20,
    criteria: "lessons_1",
    check: (c) => c.lessonsCompleted >= 1,
  },
  {
    name: "Dedicated Student",
    description: "Complete 10 lessons",
    icon: "graduation-cap",
    points: 50,
    criteria: "lessons_10",
    check: (c) => c.lessonsCompleted >= 10,
  },
  {
    name: "Knowledge Seeker",
    description: "Complete 50 lessons",
    icon: "brain",
    points: 150,
    criteria: "lessons_50",
    check: (c) => c.lessonsCompleted >= 50,
  },
  {
    name: "Course Conqueror",
    description: "Finish your first course",
    icon: "trophy",
    points: 100,
    criteria: "courses_1",
    check: (c) => c.coursesCompleted >= 1,
  },
  {
    name: "On Fire",
    description: "Reach a 3-day learning streak",
    icon: "flame",
    points: 30,
    criteria: "streak_3",
    check: (c) => c.longestStreak >= 3,
  },
  {
    name: "Unstoppable",
    description: "Reach a 7-day learning streak",
    icon: "zap",
    points: 75,
    criteria: "streak_7",
    check: (c) => c.longestStreak >= 7,
  },
  {
    name: "XP Collector",
    description: "Earn 1,000 XP",
    icon: "star",
    points: 100,
    criteria: "points_1000",
    check: (c) => c.points >= 1000,
  },
];

/** Insert the built-in achievements if they don't exist yet. */
export async function ensureAchievements() {
  await db
    .insert(achievements)
    .values(
      ACHIEVEMENT_DEFS.map(({ name, description, icon, points, criteria }) => ({
        name,
        description,
        icon,
        points,
        criteria,
      }))
    )
    .onConflictDoNothing({ target: achievements.name });
}

async function getUserCounts(userId: string): Promise<UserCounts> {
  const [user, [lessons], [enrolled], [completedCourses]] = await Promise.all([
    db.query.users.findFirst({ where: eq(users.id, userId) }),
    db
      .select({ n: count() })
      .from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.completed, true))),
    db
      .select({ n: count() })
      .from(enrollments)
      .where(eq(enrollments.userId, userId)),
    db
      .select({ n: count() })
      .from(enrollments)
      .where(
        and(eq(enrollments.userId, userId), isNotNull(enrollments.completedAt))
      ),
  ]);

  return {
    lessonsCompleted: lessons?.n ?? 0,
    coursesEnrolled: enrolled?.n ?? 0,
    coursesCompleted: completedCourses?.n ?? 0,
    longestStreak: user?.longestStreak ?? 0,
    points: user?.points ?? 0,
  };
}

/**
 * Award any achievements the user now qualifies for.
 * Returns the names of newly earned achievements.
 */
export async function checkAchievements(userId: string): Promise<string[]> {
  await ensureAchievements();

  const [counts, all, earned] = await Promise.all([
    getUserCounts(userId),
    db.query.achievements.findMany(),
    db.query.userAchievements.findMany({
      where: eq(userAchievements.userId, userId),
    }),
  ]);

  const earnedIds = new Set(earned.map((e) => e.achievementId));
  const newlyEarned: string[] = [];

  for (const def of ACHIEVEMENT_DEFS) {
    const row = all.find((a) => a.name === def.name);
    if (!row || earnedIds.has(row.id) || !def.check(counts)) continue;

    const inserted = await db
      .insert(userAchievements)
      .values({ userId, achievementId: row.id })
      .onConflictDoNothing()
      .returning();

    if (inserted.length > 0) {
      newlyEarned.push(row.name);
      await awardPoints(userId, row.points);
    }
  }

  return newlyEarned;
}
