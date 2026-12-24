"use client";

import { CheckCircle, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { getYouTubeId, YouTubeVideo } from "@/components/common/youtube-video";
import { LessonContent } from "@/components/course/lesson-content";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Lesson } from "@/lib/types";

interface LessonDialogProps {
  lesson: Lesson | null;
  total: number;
  enrolled: boolean;
  isSaving: boolean;
  previous?: Lesson;
  next?: Lesson;
  onSelect: (lessonId: string | null) => void;
  onComplete: (lesson: Lesson) => void;
}

export function LessonDialog({
  lesson,
  total,
  enrolled,
  isSaving,
  previous,
  next,
  onSelect,
  onComplete,
}: LessonDialogProps) {
  const videoId = getYouTubeId(lesson?.videoUrl ?? null);

  return (
    <Dialog
      open={lesson !== null}
      onOpenChange={(open) => {
        if (!open) onSelect(null);
      }}
    >
      {lesson && (
        <DialogContent className="flex max-w-3xl flex-col overflow-hidden p-0">
          <div className="border-b px-6 py-4">
            <DialogTitle>{lesson.title}</DialogTitle>
            <DialogDescription className="mt-1">
              Lesson {lesson.order} of {total}
              {!enrolled && " · Free preview"}
            </DialogDescription>
          </div>

          {/* The key resets the scroll position when the lesson changes */}
          <div key={lesson.id} className="flex-1 space-y-6 overflow-y-auto p-6">
            {videoId && <YouTubeVideo videoId={videoId} title={lesson.title} />}
            {lesson.content && <LessonContent content={lesson.content} />}
            {!videoId && !lesson.content && (
              <p className="text-gray-500">This lesson has no content yet.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-4">
            <Button
              variant="ghost"
              disabled={!previous}
              onClick={() => previous && onSelect(previous.id)}
            >
              <ChevronLeft /> Previous
            </Button>

            <div className="flex items-center gap-2">
              {!enrolled ? (
                <p className="text-sm text-gray-500">Enroll to keep going</p>
              ) : lesson.completed ? (
                <span className="flex items-center gap-1.5 px-2 text-sm font-medium text-green-700">
                  <CheckCircle className="size-4" /> Completed
                </span>
              ) : (
                <Button
                  onClick={() => onComplete(lesson)}
                  disabled={isSaving}
                  className="bg-purple-600 text-white hover:bg-purple-700"
                >
                  {isSaving && <Loader2 className="animate-spin" />}
                  {next ? "Complete and continue" : "Complete lesson"}
                </Button>
              )}
              {enrolled && lesson.completed && next && (
                <Button variant="outline" onClick={() => onSelect(next.id)}>
                  Next <ChevronRight />
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
