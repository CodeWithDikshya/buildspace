"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronLeft, Clock, ExternalLink, GitFork, Sparkles, Star } from "lucide-react";
import { DifficultyBadge } from "@/components/common/difficulty-badge";
import { ErrorCard } from "@/components/common/error-card";
import { SubmissionForm } from "@/components/project/submission-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/fetcher";
import { formatDate } from "@/lib/format";
import type { ProjectDetail } from "@/lib/types";

const linkClass =
  "inline-flex items-center gap-1.5 text-sm font-medium text-purple-700 underline-offset-4 hover:underline";

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    data: project,
    error,
    refetch,
  } = useQuery({
    queryKey: ["project", slug],
    queryFn: () => api<ProjectDetail>(`/api/projects/${slug}`),
  });

  if (error) return <ErrorCard message={error.message} onRetry={refetch} />;
  if (!project) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <div className="space-y-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-purple-700"
      >
        <ChevronLeft className="size-4" /> All projects
      </Link>

      <div>
        <DifficultyBadge difficulty={project.difficulty} />
        <h1 className="mt-3 text-2xl font-bold md:text-4xl">{project.title}</h1>
        <p className="mt-2 text-gray-600 md:text-lg">{project.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" /> About {project.hours} hours
          </span>
          <span className="flex items-center gap-1.5">
            <Star className="size-4 fill-yellow-400 text-yellow-400" />
            {project.points} XP
          </span>
          <div className="flex flex-wrap gap-1.5">
            {project.skills.map((skill) => (
              <Badge key={skill} variant="outline">
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>What to build</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-base">
                {project.requirements.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-green-700" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Go further</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-base">
                {project.stretch.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Sparkles className="mt-1 size-4 shrink-0 text-purple-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {project.mySubmission ? "Your submission" : "Submit your work"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* The key reloads the saved values after a save */}
            <SubmissionForm
              key={project.mySubmission?.id ?? "new"}
              slug={project.slug}
              points={project.points}
              submission={project.mySubmission}
            />
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="gallery-heading">
        <h2 id="gallery-heading" className="mb-3 text-lg font-semibold">
          Built by other learners
        </h2>
        {project.gallery.length === 0 ? (
          <p className="text-gray-600">
            Nobody else has submitted this one yet.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.gallery.map((entry) => (
              <li key={entry.id}>
                <Card size="sm" className="h-full">
                  <CardContent className="space-y-3">
                    <div className="flex justify-between gap-2">
                      <p className="truncate font-medium">{entry.learner}</p>
                      <span className="shrink-0 text-xs text-gray-500">
                        {formatDate(entry.createdAt)}
                      </span>
                    </div>
                    {entry.notes && (
                      <p className="line-clamp-4 wrap-break-word text-gray-600">
                        {entry.notes}
                      </p>
                    )}
                    <div className="flex gap-4">
                      <a
                        href={entry.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className={linkClass}
                      >
                        <GitFork className="size-4" /> Code
                      </a>
                      {entry.liveUrl && (
                        <a
                          href={entry.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className={linkClass}
                        >
                          <ExternalLink className="size-4" /> Live site
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
