"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, Flame, Hammer, Trophy, Zap } from "lucide-react";
import { ButtonLink } from "@/components/common/button-link";
import { ErrorCard } from "@/components/common/error-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/fetcher";
import { formatDate } from "@/lib/format";
import type { CourseSummary, StreakInfo, UserStats } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useUser();
  const queryClient = useQueryClient();
  const userId = user?.id;

  // Copy the latest name and photo from Clerk once per visit
  useEffect(() => {
    if (!userId) return;
    api("/api/user/stat/sync", { method: "POST" })
      .then(() => queryClient.invalidateQueries({ queryKey: ["leaderboard"] }))
      // Not worth interrupting the user: it's tried again next visit
      .catch((error) => console.error("Profile sync failed:", error));
  }, [userId, queryClient]);

  const {
    data: stats,
    error,
    refetch,
  } = useQuery({
    queryKey: ["stats"],
    queryFn: () => api<UserStats>("/api/user/stat"),
    enabled: !!user,
  });
  const { data: streak } = useQuery({
    queryKey: ["streak"],
    queryFn: () => api<StreakInfo>("/api/user/streak"),
    enabled: !!user,
  });
  const { data: courses } = useQuery({
    queryKey: ["courses"],
    queryFn: () => api<CourseSummary[]>("/api/courses"),
    enabled: !!user,
  });

  if (error) return <ErrorCard message={error.message} onRetry={refetch} />;
  if (!stats) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const inProgress = (courses ?? []).filter(
    (c) => c.enrolled && c.progress < 100
  );
  const statCards = [
    { title: "Total XP", value: stats.totalXp.toLocaleString("en-US"), icon: Zap, color: "bg-yellow-50 text-yellow-600" },
    { title: "Lessons done", value: stats.lessonsCompleted, icon: BookOpen, color: "bg-blue-50 text-blue-600" },
    { title: "Projects built", value: stats.projectsSubmitted, icon: Hammer, color: "bg-green-50 text-green-700" },
    { title: "Achievements", value: stats.achievementsCount, icon: Trophy, color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Dashboard</h1>
        <p className="mt-1 text-gray-600">
          {streak?.activeToday
            ? "You've learned something today. Nice work."
            : stats.currentStreak > 0
              ? "Finish a lesson today to keep your streak going."
              : "Finish a lesson today to start a streak."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ title, value, icon: Icon, color }) => (
          <Card key={title} size="sm">
            <CardContent className="flex flex-row items-center gap-3 md:gap-4">
              <div className={cn("hidden rounded-lg p-3 sm:block", color)}>
                <Icon className="size-6" />
              </div>
              <div>
                <p className="text-sm text-gray-600">{title}</p>
                <p className="text-2xl font-bold tabular-nums">{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Continue learning</CardTitle>
            </CardHeader>
            <CardContent>
              {inProgress.length > 0 ? (
                <ul className="divide-y">
                  {inProgress.slice(0, 3).map((course) => (
                    <li
                      key={course.id}
                      className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <p className="truncate font-medium">{course.title}</p>
                        <Progress
                          value={course.progress}
                          aria-label={`Progress in ${course.title}`}
                        />
                        <p className="text-xs text-gray-600">
                          {course.completedLessons} of {course.totalLessons} lessons
                        </p>
                      </div>
                      <ButtonLink
                        variant="outline"
                        href={`/courses/${course.id}`}
                      >
                        Continue
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-start gap-4">
                  <p className="text-gray-600">
                    {stats.coursesCompleted > 0
                      ? "You're all caught up. Put your skills to work in a project."
                      : "You haven't started a course yet."}
                  </p>
                  <ButtonLink
                    href={stats.coursesCompleted > 0 ? "/projects" : "/courses"}
                    className="bg-purple-600 text-white hover:bg-purple-700"
                  >
                    {stats.coursesCompleted > 0 ? "Pick a project" : "Browse courses"}
                  </ButtonLink>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentActivity.length > 0 ? (
                <ul className="divide-y">
                  {stats.recentActivity.map((activity) => (
                    <li
                      key={activity.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{activity.lessonTitle}</p>
                        <Link
                          href={`/courses/${activity.courseId}`}
                          className="text-sm text-gray-600 hover:text-purple-700"
                        >
                          {activity.courseTitle}
                        </Link>
                      </div>
                      {activity.completedAt && (
                        <span className="shrink-0 text-xs text-gray-500">
                          {formatDate(activity.completedAt)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-600">
                  Lessons you finish will show up here.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Level {stats.level}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Progress value={stats.levelProgress} aria-label="Progress to next level" />
              <p className="text-gray-600">
                {stats.nextLevelPoints - stats.totalXp} XP to level {stats.level + 1}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flame className="size-5 text-orange-500" />
                {stats.currentStreak > 0
                  ? `${stats.currentStreak}-day streak`
                  : "No streak yet"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex justify-between">
                {(streak?.week ?? []).map((day) => (
                  <li key={day.date} className="flex flex-col items-center gap-1.5">
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full",
                        day.active ? "bg-orange-500 text-white" : "bg-gray-100"
                      )}
                    >
                      {day.active && <Check className="size-4" />}
                      <span className="sr-only">
                        {day.active ? "Active" : "Not active"}
                      </span>
                    </span>
                    <span className="text-xs text-gray-600">{day.day}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-gray-600">
                Longest streak: {stats.longestStreak}{" "}
                {stats.longestStreak === 1 ? "day" : "days"}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
