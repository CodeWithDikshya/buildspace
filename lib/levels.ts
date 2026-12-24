// Level and streak rules. No database access here, so they are easy to test.

export const POINTS_PER_LEVEL = 100;
export const POINTS_PER_LESSON = 10;

export function calculateLevel(points: number): number {
  return Math.floor(points / POINTS_PER_LEVEL) + 1;
}

export function calculateNextLevelPoints(level: number): number {
  return level * POINTS_PER_LEVEL;
}

export function calculateLevelProgress(points: number): number {
  const start = (calculateLevel(points) - 1) * POINTS_PER_LEVEL;
  return Math.round(((points - start) / POINTS_PER_LEVEL) * 100);
}

/** Calendar day in UTC, e.g. "2026-12-24". */
export function toDateKey(date: Date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  return Math.round(
    (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000
  );
}

/** Streak to display: resets to 0 if the user missed more than a day. */
export function getActiveStreak(
  user: { currentStreak: number; lastActive: Date | null },
  now: Date = new Date()
) {
  if (!user.lastActive) return 0;
  const gap = daysBetween(toDateKey(user.lastActive), toDateKey(now));
  return gap <= 1 ? user.currentStreak : 0;
}

/** Streak after the user does something today. */
export function nextStreak(
  currentStreak: number,
  lastActive: Date | null,
  now: Date = new Date()
) {
  if (!lastActive) return 1;
  const gap = daysBetween(toDateKey(lastActive), toDateKey(now));
  if (gap === 0) return currentStreak;
  return gap === 1 ? currentStreak + 1 : 1;
}

/** Users with equal points share a rank: 300, 200, 200, 100 → 1, 2, 2, 4. */
export function rankByPoints<T extends { points: number }>(sorted: T[]) {
  let rank = 0;
  return sorted.map((entry, index) => {
    if (index === 0 || entry.points !== sorted[index - 1].points) {
      rank = index + 1;
    }
    return { ...entry, rank };
  });
}
