import { db } from "@/components/schema/drizzle";
import {
  achievements,
  certificates,
  enrollments,
  progress,
  projectSubmissions,
  userAchievements,
  users,
} from "@/components/schema";
import { and, count, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { POINTS_PER_LEVEL, nextStreak, toDateKey } from "@/lib/levels";

export * from "@/lib/levels";

// ---------- Streaks ----------

/** Record activity for today and bump the streak if this is a new day. */
export async function updateStreak(userId: string) {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  if (!user) throw new Error("User not found");

  const now = new Date();
  const activeToday =
    user.lastActive !== null && toDateKey(user.lastActive) === toDateKey(now);
  if (activeToday) {
    return {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      increased: false,
    };
  }

  const currentStreak = nextStreak(user.currentStreak, user.lastActive, now);
  const longestStreak = Math.max(currentStreak, user.longestStreak);

  await db
    .update(users)
    .set({ currentStreak, longestStreak, lastActive: now })
    .where(eq(users.id, userId));

  return { currentStreak, longestStreak, increased: true };
}

// ---------- Points ----------

// Lets the helpers below run on their own or inside a transaction
type Executor = Pick<typeof db, "insert" | "update">;

/** Add points and update the level in one statement, so they can't disagree. */
export async function awardPoints(
  userId: string,
  amount: number,
  executor: Executor = db
) {
  if (amount <= 0) return;
  await executor
    .update(users)
    .set({
      points: sql`${users.points} + ${amount}`,
      level: sql`(${users.points} + ${amount}) / ${POINTS_PER_LEVEL} + 1`,
    })
    .where(eq(users.id, userId));
}

// ---------- Course completion ----------

type Learner = { id: string; name: string | null };
type FinishedCourse = { id: string; title: string; points: number };

/** Creates the certificate if there isn't one. Returns true when it's new. */
export async function issueCertificate(
  user: Learner,
  course: FinishedCourse,
  executor: Executor = db
) {
  const issued = await executor
    .insert(certificates)
    .values({
      userId: user.id,
      courseId: course.id,
      learnerName: user.name ?? "Learner",
      courseTitle: course.title,
    })
    .onConflictDoNothing()
    .returning({ id: certificates.id });
  return issued.length > 0;
}

/**
 * Marks a course finished, issues its certificate and pays the bonus, all or
 * nothing. Only the request that sets completedAt and creates the certificate
 * pays, so double-clicks and re-enrolling can't collect the bonus again.
 */
export async function completeCourse(user: Learner, course: FinishedCourse) {
  return db.transaction(async (tx) => {
    const flipped = await tx
      .update(enrollments)
      .set({ completed: true, completedAt: new Date() })
      .where(
        and(
          eq(enrollments.userId, user.id),
          eq(enrollments.courseId, course.id),
          isNull(enrollments.completedAt)
        )
      )
      .returning({ id: enrollments.id });
    if (flipped.length === 0) return 0;

    const isNew = await issueCertificate(user, course, tx);
    const bonus = isNew ? course.points : 0;
    await awardPoints(user.id, bonus, tx);
    return bonus;
  });
}

// ---------- Achievements ----------

type UserCounts = {
  lessonsCompleted: number;
  coursesCompleted: number;
  coursesEnrolled: number;
  longestStreak: number;
  points: number;
  projectsSubmitted: number;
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
  {
    name: "Project Builder",
    description: "Submit your first project",
    icon: "hammer",
    points: 40,
    criteria: "projects_1",
    check: (c) => c.projectsSubmitted >= 1,
  },
  {
    name: "Portfolio Ready",
    description: "Submit 3 projects",
    icon: "briefcase",
    points: 120,
    criteria: "projects_3",
    check: (c) => c.projectsSubmitted >= 3,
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
  const [user, [lessons], [enrolled], [completedCourses], [projects]] =
    await Promise.all([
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
    db
      .select({ n: count() })
      .from(projectSubmissions)
      .where(eq(projectSubmissions.userId, userId)),
  ]);

  return {
    lessonsCompleted: lessons?.n ?? 0,
    coursesEnrolled: enrolled?.n ?? 0,
    coursesCompleted: completedCourses?.n ?? 0,
    longestStreak: user?.longestStreak ?? 0,
    points: user?.points ?? 0,
    projectsSubmitted: projects?.n ?? 0,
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
