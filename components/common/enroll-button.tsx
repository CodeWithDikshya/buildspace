"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Loader2 } from "lucide-react";
import { useRewardToasts, useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { api } from "@/lib/fetcher";
import type { Reward } from "@/lib/types";
import { cn } from "@/lib/utils";

export function EnrollButton({
  courseId,
  className,
}: {
  courseId: string;
  className?: string;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const showRewards = useRewardToasts();

  const enroll = useMutation({
    mutationFn: () =>
      api<Reward>(`/api/courses/${courseId}/enroll`, { method: "POST" }),
    onSuccess: (reward) => {
      toast("You're enrolled. Good luck!");
      showRewards(reward);
      return queryClient.invalidateQueries();
    },
    onError: (error) => toast(error.message, "error"),
  });

  return (
    <Button
      size="lg"
      onClick={() => enroll.mutate()}
      disabled={enroll.isPending}
      className={cn(
        "bg-linear-to-r from-purple-600 to-indigo-600 px-4 text-white hover:from-purple-700 hover:to-indigo-700",
        className
      )}
    >
      {enroll.isPending ? <Loader2 className="animate-spin" /> : <BookOpen />}
      Enroll now
    </Button>
  );
}

export function LeaveCourseButton({ courseId }: { courseId: string }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const toast = useToast();

  const leave = useMutation({
    mutationFn: () =>
      api(`/api/courses/${courseId}/enroll`, { method: "DELETE" }),
    onSuccess: () => {
      setOpen(false);
      toast("You've left this course");
      return queryClient.invalidateQueries();
    },
    onError: (error) => toast(error.message, "error"),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="sm" className="w-full text-gray-500" />
        }
      >
        Leave course
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Leave this course?</DialogTitle>
        <DialogDescription>
          Your finished lessons and XP are kept, so you can come back and carry
          on.
        </DialogDescription>
        <div className="mt-6 flex justify-end gap-2">
          <DialogClose render={<Button variant="outline" />}>Stay</DialogClose>
          <Button
            variant="destructive"
            onClick={() => leave.mutate()}
            disabled={leave.isPending}
          >
            Leave course
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
