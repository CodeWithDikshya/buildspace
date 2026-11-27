"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { Award, Flame } from "lucide-react";

export function DashboardHeader() {
  const { user } = useUser();

  const { data: stats } = useQuery({
    queryKey: ["stats", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/user/stat");
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
    enabled: !!user,
    staleTime: 30000,
  });

  const displayName =
    user?.username ||
    user?.firstName ||
    user?.emailAddresses[0]?.emailAddress ||
    "Learner";
  const currentStreak = stats?.currentStreak ?? 0;
  const totalXP = stats?.totalXp ?? 0;
  const level = stats?.level ?? 1;

  return (
    <header className="bg-white dark:bg-gray-900 border-b px-6 py-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Welcome back, {displayName}!</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Keep learning, keep growing
          </p>
        </div>

        <div className="flex items-center gap-6">
          {/* Streak */}
          <div className="flex items-center gap-2" title="Current streak">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="font-semibold">{currentStreak}</span>
          </div>

          {/* XP and level */}
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            <span className="font-semibold">{totalXP} XP</span>
            <span className="text-xs text-gray-500">Lvl {level}</span>
          </div>

          <UserButton />
        </div>
      </div>
    </header>
  );
}
