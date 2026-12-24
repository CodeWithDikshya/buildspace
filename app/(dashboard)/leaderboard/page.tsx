"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Star } from "lucide-react";
import { ErrorCard } from "@/components/common/error-card";
import { api } from "@/lib/fetcher";
import { cn } from "@/lib/utils";

interface LeaderboardEntry {
  id: string;
  name: string | null;
  username: string | null;
  avatarUrl: string | null;
  points: number;
  level: number;
  currentStreak: number;
  rank: number;
  isMe: boolean;
}

interface Leaderboard {
  entries: LeaderboardEntry[];
  userRank: number;
  userPoints: number;
  userLevel: number;
  userStreak: number;
}

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const { user } = useUser();

  const {
    data: leaderboard,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => api<Leaderboard>("/api/user/leaderboard"),
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-orange-600" />;
    return <span className="text-sm text-gray-600">{rank}</span>;
  };

  if (error) return <ErrorCard message={error.message} onRetry={refetch} />;
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
      </div>
    );
  }

  const topThree = leaderboard?.entries?.slice(0, 3) || [];
  const restEntries = leaderboard?.entries?.slice(3) || [];
  const currentUserRank = leaderboard?.userRank;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Leaderboard</h1>
        <p className="text-gray-600 mt-1">Top learners ranked by total XP</p>
      </div>

      {/* Your Rank Card */}
      {currentUserRank && (
        <Card className="bg-linear-to-r from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 border-purple-200 dark:border-purple-800">
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-xs text-gray-600">Your Rank</p>
                  <p className="text-2xl font-bold text-purple-600">
                    #{currentUserRank}
                  </p>
                </div>
                <div>
                  <p className="font-semibold">
                    {user?.fullName || user?.username || "You"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {leaderboard?.userPoints?.toLocaleString("en-US") || 0} XP • Level{" "}
                    {leaderboard?.userLevel || 1}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="gap-1">
                <Star className="h-3 w-3 text-yellow-500" />
                {leaderboard?.userStreak || 0} day streak
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {topThree.map((entry) => (
            <Card
              key={entry.id}
              className={`text-center ${
                entry.rank === 1
                  ? "border-yellow-500 bg-linear-to-b from-yellow-50 to-transparent dark:from-yellow-950/20"
                  : entry.rank === 2
                    ? "border-gray-400"
                    : "border-orange-600"
              }`}
            >
              <CardContent>
                <div className="text-4xl mb-2">
                  {/* By rank, not position, so ties get the same medal */}
                  {MEDALS[entry.rank - 1]}
                </div>
                <Avatar className="h-16 w-16 mx-auto mb-3">
                  <AvatarImage src={entry.avatarUrl || undefined} />
                  <AvatarFallback className="bg-linear-to-r from-purple-600 to-indigo-600 text-white text-lg">
                    {(entry.name || entry.username || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className="font-semibold text-lg truncate">
                  {entry.name || entry.username || "Anonymous"}
                </p>
                <p className="text-2xl font-bold text-purple-600 mt-2">
                  {entry.points.toLocaleString("en-US")} XP
                </p>
                <p className="text-sm text-gray-600">Level {entry.level}</p>
                <div className="flex items-center justify-center gap-1 mt-2 text-xs text-orange-500">
                  🔥 {entry.currentStreak} day streak
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rest of Leaderboard */}
      {restEntries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>All Rankings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {restEntries.map((entry) => (
                <div
                  key={entry.id}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg transition-colors",
                    entry.isMe
                      ? "bg-purple-50"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 text-center font-semibold">
                      {getRankIcon(entry.rank)}
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={entry.avatarUrl || undefined} />
                      <AvatarFallback className="bg-purple-100 text-purple-600 dark:bg-purple-900/30">
                        {(entry.name || entry.username || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {entry.name || entry.username || "Anonymous"}
                      </p>
                      <p className="text-xs text-gray-600">
                        Level {entry.level} • 🔥 {entry.currentStreak} days
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-purple-600">
                      {entry.points.toLocaleString("en-US")} XP
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {leaderboard?.entries?.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Trophy className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-600">No leaderboard data yet</p>
            <p className="text-sm text-gray-400">
              Complete lessons to earn XP and appear here!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}