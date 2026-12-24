import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock, Star } from "lucide-react";
import { DifficultyBadge } from "@/components/common/difficulty-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDuration } from "@/lib/format";
import type { CourseSummary } from "@/lib/types";

export function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Link
      href={`/courses/${course.id}`}
      className="group block h-full rounded-xl focus-visible:ring-3 focus-visible:ring-purple-500/60 focus-visible:outline-none"
    >
      <Card className="h-full gap-4 pt-0 pb-5 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
        <div className="relative aspect-video w-full overflow-hidden bg-linear-to-br from-purple-600 to-indigo-700">
          {course.thumbnail ? (
            <Image
              src={course.thumbnail}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-end p-5">
              <BookOpen
                aria-hidden="true"
                className="absolute -top-4 -right-4 size-32 text-white/15"
              />
              <p className="line-clamp-2 text-xl leading-snug font-bold text-white">
                {course.title}
              </p>
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col px-5">
          <div className="mb-2">
            <DifficultyBadge difficulty={course.difficulty} />
          </div>
          <h2 className="line-clamp-2 text-base font-semibold">{course.title}</h2>
          {course.description && (
            <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
              {course.description}
            </p>
          )}

          <div className="mt-auto space-y-3 pt-4">
            {course.enrolled && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>
                    {course.completedLessons} of {course.totalLessons} lessons
                  </span>
                  <span className="tabular-nums">{course.progress}%</span>
                </div>
                <Progress
                  value={course.progress}
                  aria-label={`Progress in ${course.title}`}
                />
              </div>
            )}
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <Clock className="size-4" /> About {formatDuration(course.duration)}
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="size-4 fill-yellow-400 text-yellow-400" />
                {course.points} XP
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
