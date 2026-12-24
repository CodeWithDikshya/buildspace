"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
  BookOpen,
  Brain,
  Briefcase,
  Flame,
  GraduationCap,
  Hammer,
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
import { ErrorCard } from "@/components/common/error-card";
import { api } from "@/lib/fetcher";
import { formatDate } from "@/lib/format";
import type { CertificateSummary } from "@/lib/types";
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
  hammer: Hammer,
  briefcase: Briefcase,
};

export default function AchievementsPage() {
  const {
    data: achievements = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["achievements"],
    queryFn: () => api<Achievement[]>("/api/user/achievements"),
  });
  const { data: certificates = [] } = useQuery({
    queryKey: ["certificates"],
    queryFn: () => api<CertificateSummary[]>("/api/user/certificates"),
  });

  if (error) return <ErrorCard message={error.message} onRetry={refetch} />;

  const earnedCount = achievements.filter((a) => a.earned).length;
  const total = achievements.length;
  const earnedXp = achievements
    .filter((a) => a.earned)
    .reduce((sum, a) => sum + a.points, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Achievements</h1>
        <p className="text-gray-600 mt-1">
          Unlock badges by learning consistently
        </p>
      </div>

      {/* Summary */}
      <Card className="bg-linear-to-r from-purple-600 to-indigo-600 text-white border-0">
        <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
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
              aria-label="Achievements unlocked"
              className="[&_[data-slot=progress-indicator]]:bg-white [&_[data-slot=progress-track]]:bg-white/25"
            />
            <p className="text-sm text-white/80">
              {earnedXp} XP earned from achievements
            </p>
          </div>
        </CardContent>
      </Card>

      {certificates.length > 0 && (
        <section aria-labelledby="certificates-heading">
          <h2 id="certificates-heading" className="mb-3 text-lg font-semibold">
            Certificates
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/certificates/${c.id}`}
                  className="flex h-full items-center gap-4 rounded-xl border border-green-200 bg-green-50 p-4 transition-colors hover:bg-green-100"
                >
                  <Award className="size-8 shrink-0 text-green-700" />
                  <span>
                    <span className="block font-medium">{c.courseTitle}</span>
                    <span className="text-sm text-gray-600">
                      Issued {formatDate(c.issuedAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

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
                    : "bg-gray-50 text-gray-600"
                )}
              >
                <CardContent className="flex flex-row gap-4">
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
                      <Lock className="h-6 w-6 text-gray-600" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{a.name}</h3>
                      <Badge variant="outline" className="shrink-0">
                        +{a.points} XP
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-600">
                      {a.description}
                    </p>
                    {a.earned && a.earnedAt && (
                      <p className="mt-2 text-xs text-purple-600">
                        Earned {formatDate(a.earnedAt)}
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
