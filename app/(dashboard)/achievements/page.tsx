"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Award,
  BookOpen,
  Brain,
  Flame,
  GraduationCap,
  Lock,
  Rocket,
  Star,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string | null;
  points: number;
  earned: boolean;
  earnedAt: string | null;
}

const ICONS: Record<string, LucideIcon> = {
  rocket: Rocket,
  "book-open": BookOpen,
  "graduation-cap": GraduationCap,
  brain: Brain,
  trophy: Trophy,
  flame: Flame,
  zap: Zap,
  star: Star,
};

export default function AchievementsPage() {
  const { data: achievements = [], isLoading } = useQuery<Achievement[]>({
    queryKey: ["achievements"],
    queryFn: async () => {
      const res = await fetch("/api/user/achievements");
      if (!res.ok) throw new Error("Failed to fetch achievements");
      return res.json();
    },
  });

  const earnedCount = achievements.filter((a) => a.earned).length;
  const total = achievements.length;
  const earnedXp = achievements
    .filter((a) => a.earned)
    .reduce((sum, a) => sum + a.points, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Achievements</h1>
        <p className="text-gray-500 mt-1">
          Unlock badges by learning consistently
        </p>
      </div>

      {/* Summary */}
      <Card className="bg-linear-to-r from-purple-600 to-indigo-600 text-white border-0">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-white/20 p-3">
              <Award className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm text-white/80">Unlocked</p>
              <p className="text-3xl font-bold">
                {earnedCount} / {total}
              </p>
            </div>
          </div>
          <div className="w-full md:w-1/2 space-y-2">
            <Progress
              value={total ? (earnedCount / total) * 100 : 0}
              className="h-2 bg-white/20"
            />
            <p className="text-sm text-white/80">
              {earnedXp} XP earned from achievements
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => {
            const Icon = (a.icon && ICONS[a.icon]) || Trophy;
            return (
              <Card
                key={a.id}
                className={cn(
                  "transition-all",
                  a.earned
                    ? "border-purple-300 shadow-md"
                    : "opacity-60 grayscale"
                )}
              >
                <CardContent className="flex gap-4 p-6">
                  <div
                    className={cn(
                      "flex h-14 w-14 shrink-0 items-center justify-center rounded-full",
                      a.earned
                        ? "bg-linear-to-br from-purple-600 to-indigo-600"
                        : "bg-gray-200 dark:bg-gray-800"
                    )}
                  >
                    {a.earned ? (
                      <Icon className="h-7 w-7 text-white" />
                    ) : (
                      <Lock className="h-6 w-6 text-gray-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{a.name}</h3>
                      <Badge variant="outline" className="shrink-0">
                        +{a.points} XP
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      {a.description}
                    </p>
                    {a.earned && a.earnedAt && (
                      <p className="mt-2 text-xs text-purple-600">
                        Earned {new Date(a.earnedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
