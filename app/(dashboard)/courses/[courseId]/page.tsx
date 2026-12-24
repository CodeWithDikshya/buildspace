"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Award,
  CheckCircle,
  ChevronLeft,
  Clock,
  Lock,
  PlayCircle,
} from "lucide-react";
import { ButtonLink } from "@/components/common/button-link";
import { DifficultyBadge } from "@/components/common/difficulty-badge";
import { EnrollButton, LeaveCourseButton } from "@/components/common/enroll-button";
import { ErrorCard } from "@/components/common/error-card";
import { LessonDialog } from "@/components/course/lesson-dialog";
import { useRewardToasts, useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/fetcher";
import { formatDuration } from "@/lib/format";
import type { CourseDetail, Lesson, Reward } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const queryClient = useQueryClient();
  const toast = useToast();
  const showRewards = useRewardToasts();
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);

  const {
    data: course,
    error,
    refetch,
  } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => api<CourseDetail>(`/api/courses/${courseId}`),
  });

  const complete = useMutation({
    mutationFn: (lesson: Lesson) =>
      api<Reward>("/api/user/progress", {
        method: "POST",
        body: JSON.stringify({ lessonId: lesson.id }),
      }),
    onSuccess: async (reward, lesson) => {
      showRewards(reward);
      await queryClient.invalidateQueries();
      // Move on, unless the learner closed the dialog or changed lesson
      const index = lessons.findIndex((l) => l.id === lesson.id);
      const nextId = lessons[index + 1]?.id ?? null;
      setOpenLessonId((open) => (open === lesson.id ? nextId : open));
    },
    onError: (err) => toast(err.message, "error"),
  });

  if (error) return <ErrorCard message={error.message} onRetry={refetch} />;
  if (!course) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const { lessons, enrolled } = course;
  const openIndex = lessons.findIndex((l) => l.id === openLessonId);
  const completedCount = lessons.filter((l) => l.completed).length;
  const progress = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0;
  const nextLesson = lessons.find((l) => !l.completed);
  const unlocked = (lesson?: Lesson) =>
    lesson && !lesson.locked ? lesson : undefined;

  return (
    <div className="space-y-6">
      <Link
        href="/courses"
        className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-purple-700"
      >
        <ChevronLeft className="size-4" /> All courses
      </Link>

      <section className="rounded-xl bg-linear-to-r from-purple-700 to-indigo-800 p-6 text-white md:p-8">
        <DifficultyBadge difficulty={course.difficulty} />
        <h1 className="mt-3 text-2xl font-bold text-balance md:text-4xl">
          {course.title}
        </h1>
        {course.description && (
          <p className="mt-2 line-clamp-3 max-w-2xl text-white/85 md:text-lg">
            {course.description}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <span className="flex items-center gap-1.5">
            <PlayCircle className="size-4" /> {lessons.length} lessons
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" /> About {formatDuration(course.duration)}
          </span>
          <span className="flex items-center gap-1.5">
            <Award className="size-4" /> {course.points} XP bonus
          </span>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* First on phones, so the next step is visible without scrolling */}
        <Card className="lg:order-2">
          <CardHeader>
            <CardTitle>{enrolled ? "Your progress" : "Join this course"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!enrolled ? (
              <>
                <p className="text-gray-600">
                  Free to join. Earn 10 XP a lesson, plus {course.points} XP and
                  a certificate when you finish.
                </p>
                <EnrollButton courseId={course.id} className="w-full" />
              </>
            ) : (
              <>
                <div>
                  <p className="text-4xl font-bold text-purple-700 tabular-nums">
                    {progress}%
                  </p>
                  <p className="mb-3 text-gray-600">
                    {completedCount} of {lessons.length} lessons completed
                  </p>
                  <Progress value={progress} aria-label="Course progress" />
                </div>

                {course.certificateId && (
                  <ButtonLink
                    size="lg"
                    href={`/certificates/${course.certificateId}`}
                    className="w-full bg-green-700 text-white hover:bg-green-800"
                  >
                    <Award /> View certificate
                  </ButtonLink>
                )}
                {nextLesson && (
                  <Button
                    size="lg"
                    onClick={() => setOpenLessonId(nextLesson.id)}
                    className="w-full bg-purple-600 text-white hover:bg-purple-700"
                  >
                    <PlayCircle />
                    {completedCount === 0 ? "Start first lesson" : "Continue"}
                  </Button>
                )}
                {!course.completedAt && <LeaveCourseButton courseId={course.id} />}
              </>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="lessons-heading" className="lg:col-span-2">
          <h2 id="lessons-heading" className="mb-3 text-lg font-semibold">
            Lessons
          </h2>
          {lessons.length === 0 && (
            <p className="text-gray-600">This course has no lessons yet.</p>
          )}
          <ol className="space-y-2">
            {lessons.map((lesson, index) => (
              <li key={lesson.id}>
                <button
                  type="button"
                  disabled={lesson.locked}
                  onClick={() => setOpenLessonId(lesson.id)}
                  className={cn(
                    "flex w-full items-center gap-4 rounded-lg border bg-white p-4 text-left transition-colors focus-visible:ring-3 focus-visible:ring-purple-500/60 focus-visible:outline-none dark:bg-gray-900",
                    lesson.locked
                      ? "cursor-not-allowed text-gray-500"
                      : "hover:border-purple-300 hover:bg-purple-50 dark:hover:bg-gray-800",
                    lesson.completed && "border-green-200 bg-green-50"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white",
                      lesson.completed
                        ? "bg-green-600"
                        : lesson.locked
                          ? "bg-gray-400"
                          : "bg-purple-600"
                    )}
                  >
                    {lesson.completed ? (
                      <CheckCircle className="size-5" />
                    ) : lesson.locked ? (
                      <Lock className="size-4" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1 font-medium">{lesson.title}</span>
                  <span className="shrink-0 text-sm text-gray-500">
                    {lesson.completed
                      ? "Done"
                      : lesson.locked
                        ? "Locked"
                        : enrolled
                          ? "Open"
                          : "Free preview"}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <LessonDialog
        lesson={lessons[openIndex] ?? null}
        total={lessons.length}
        enrolled={enrolled}
        isSaving={complete.isPending}
        previous={unlocked(lessons[openIndex - 1])}
        next={unlocked(lessons[openIndex + 1])}
        onSelect={setOpenLessonId}
        onComplete={(lesson) => complete.mutate(lesson)}
      />
    </div>
  );
}
