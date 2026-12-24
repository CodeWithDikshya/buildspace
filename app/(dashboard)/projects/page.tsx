"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ErrorCard } from "@/components/common/error-card";
import { ProjectCard } from "@/components/project/project-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/fetcher";
import type { Difficulty, ProjectSummary } from "@/lib/types";

type Filter = "all" | Difficulty;

export default function ProjectsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const {
    data: projects,
    error,
    refetch,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: () => api<ProjectSummary[]>("/api/projects"),
  });

  const visible = projects?.filter(
    (p) => filter === "all" || p.difficulty === filter
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Projects</h1>
        <p className="mt-1 text-gray-600">
          Build one from the brief, then share your GitHub repo to earn XP
        </p>
      </div>

      <div className="overflow-x-auto">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="beginner">Beginner</TabsTrigger>
            <TabsTrigger value="intermediate">Intermediate</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {error ? (
        <ErrorCard message={error.message} onRetry={refetch} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible
            ? visible.map((p) => <ProjectCard key={p.slug} project={p} />)
            : Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-56 rounded-xl" />
              ))}
        </div>
      )}
    </div>
  );
}
