"use client";

import { Suspense } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { Award, Flame } from "lucide-react";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { api } from "@/lib/fetcher";
import type { UserStats } from "@/lib/types";

export function DashboardHeader() {
  const { user } = useUser();

  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: () => api<UserStats>("/api/user/stat"),
    enabled: !!user,
  });

  const displayName = user?.firstName || user?.username || "Learner";

  return (
    <header className="bg-white dark:bg-gray-900 border-b px-4 md:px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          {/* The menu reads the URL, so it needs its own Suspense boundary */}
          <Suspense fallback={<div className="size-9 md:hidden" />}>
            <MobileNav />
          </Suspense>
          <p className="truncate font-semibold md:text-lg">Hi, {displayName}</p>
        </div>

        <div className="flex shrink-0 items-center gap-4 md:gap-6">
          <div className="flex items-center gap-1.5" title="Current streak">
            <Flame className="w-5 h-5 text-orange-500" aria-hidden="true" />
            <span className="font-semibold tabular-nums">
              {stats?.currentStreak ?? 0}
            </span>
            <span className="sr-only">day streak</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Award
              className="hidden sm:block w-5 h-5 text-purple-600"
              aria-hidden="true"
            />
            <span className="font-semibold tabular-nums">
              {(stats?.totalXp ?? 0).toLocaleString("en-US")} XP
            </span>
            <span className="hidden sm:inline text-xs text-gray-500">
              Level {stats?.level ?? 1}
            </span>
          </div>

          <UserButton />
        </div>
      </div>
    </header>
  );
}
