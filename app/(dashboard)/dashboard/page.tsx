"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "@tanstack/react-query";
import { BookOpen, Trophy, Flame, Zap, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RecentActivity {
  id: string;
  lessonTitle: string;
  courseTitle: string;
  completedAt: string;
}

export default function DashboardPage() {
  const { user, isLoaded: isUserLoaded } = useUser();

  // Sync user mutation
  const syncUserMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/user/stat/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to sync user");
      const data = await res.json();
      console.log("User synced:", data);
      return data;
    },
    onSuccess: () => {
      refetch();
    },
  });

  // Fetch user stats
  const {
    data: stats,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["stats", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/user/stat");
      if (!res.ok) throw new Error("Failed to fetch stats");
      const data = await res.json();
      return data;
    },
    enabled: !!user,
    staleTime: 30000,
  });

  // Sync user on first load
  useEffect(() => {
    if (isUserLoaded && user) {
      syncUserMutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUserLoaded, user?.id]);

  if (!isUserLoaded || isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Total XP",
      value: stats?.totalXp ?? 0,
      icon: Zap,
      color: "text-yellow-500",
      bg: "bg-yellow-50",
    },
    {
      title: "Current Streak",
      value: `${stats?.currentStreak ?? 0} days`,
      icon: Flame,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      title: "Lessons Completed",
      value: stats?.lessonsCompleted ?? 0,
      icon: BookOpen,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      title: "Achievements",
      value: stats?.achievementsCount ?? 0,
      icon: Trophy,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-8 p-6">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.firstName || "Learner"}! 👋
        </h1>
        <p className="mt-1 text-gray-500">
          Keep up the great work. Here&apos;s your learning progress.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className={`rounded-lg p-3 ${stat.bg}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {stats?.recentActivity && stats.recentActivity.length > 0 ? (
            <div className="space-y-4">
              {stats.recentActivity.map((activity: RecentActivity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-green-50 p-2">
                      <BookOpen className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">{activity.lessonTitle}</p>
                      <p className="text-sm text-gray-500">
                        {activity.courseTitle}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">
                    {new Date(activity.completedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>No activity yet</p>
              <p className="text-sm">Complete a lesson to get started!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}