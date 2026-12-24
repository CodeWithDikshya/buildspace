"use client";

import type { FormEvent, ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRewardToasts, useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError } from "@/lib/fetcher";
import { MAX_NOTES } from "@/lib/submission";
import type { Reward, Submission } from "@/lib/types";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function SubmissionForm({
  slug,
  points,
  submission,
}: {
  slug: string;
  points: number;
  submission: Submission | null;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const showRewards = useRewardToasts();

  const save = useMutation({
    mutationFn: (values: Record<string, FormDataEntryValue>) =>
      api<Reward & { created: boolean }>(`/api/projects/${slug}/submission`, {
        method: "PUT",
        body: JSON.stringify(values),
      }),
    onSuccess: (result) => {
      toast(result.created ? "Project submitted" : "Submission updated");
      showRewards(result);
      return queryClient.invalidateQueries();
    },
    onError: (error) => toast(error.message, "error"),
  });

  const errors = (save.error instanceof ApiError && save.error.fields) || {};
  const errorProps = (id: string) => ({
    "aria-invalid": id in errors || undefined,
    "aria-describedby": id in errors ? `${id}-error` : undefined,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="repoUrl" label="GitHub repo" error={errors.repoUrl}>
        <Input
          id="repoUrl"
          name="repoUrl"
          type="url"
          required
          placeholder="https://github.com/you/project"
          defaultValue={submission?.repoUrl}
          {...errorProps("repoUrl")}
        />
      </Field>
      <Field id="liveUrl" label="Live link (optional)" error={errors.liveUrl}>
        <Input
          id="liveUrl"
          name="liveUrl"
          type="url"
          placeholder="https://project.vercel.app"
          defaultValue={submission?.liveUrl ?? ""}
          {...errorProps("liveUrl")}
        />
      </Field>
      <Field id="notes" label="What did you learn? (optional)" error={errors.notes}>
        <Textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={MAX_NOTES}
          defaultValue={submission?.notes ?? ""}
          {...errorProps("notes")}
        />
      </Field>
      <Button
        type="submit"
        size="lg"
        disabled={save.isPending}
        className="w-full bg-purple-600 text-white hover:bg-purple-700"
      >
        {save.isPending && <Loader2 className="animate-spin" />}
        {submission ? "Save changes" : `Submit for ${points} XP`}
      </Button>
      <p className="text-xs text-gray-600">
        Other signed-in learners can see your submission.
      </p>
    </form>
  );
}
