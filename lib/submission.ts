// Validation for project submissions, shared by the API route and the tests.

export const MAX_NOTES = 500;

export type SubmissionInput = {
  repoUrl: string;
  liveUrl: string | null;
  notes: string | null;
};

export type SubmissionErrors = Partial<Record<keyof SubmissionInput, string>>;

function parseHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    // Rejects javascript:, data: and similar links
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

/** "https://github.com/me/app/tree/main" → { owner: "me", repo: "app" } */
export function parseGitHubRepo(value: string) {
  const url = parseHttpUrl(value);
  if (!url || !/^(www\.)?github\.com$/i.test(url.hostname)) return null;
  const [owner, rawRepo] = url.pathname.split("/").filter(Boolean);
  const repo = rawRepo?.replace(/\.git$/, "");
  const valid = /^[\w.-]+$/;
  if (!owner || !repo || !valid.test(owner) || !valid.test(repo)) return null;
  return { owner, repo };
}

export function validateSubmission(
  body: unknown
): { data: SubmissionInput } | { errors: SubmissionErrors } {
  const input = (body ?? {}) as Record<string, unknown>;
  const text = (key: string) =>
    typeof input[key] === "string" ? (input[key] as string).trim() : "";

  const errors: SubmissionErrors = {};
  const repo = parseGitHubRepo(text("repoUrl"));
  const live = text("liveUrl");
  const liveUrl = live ? parseHttpUrl(live) : null;
  const notes = text("notes");

  if (!repo) {
    errors.repoUrl = "Enter a GitHub repo link, like https://github.com/you/project";
  }
  if (live && !liveUrl) {
    errors.liveUrl = "Enter a full link that starts with https://";
  }
  if (notes.length > MAX_NOTES) {
    errors.notes = `Keep notes under ${MAX_NOTES} characters`;
  }

  if (!repo || Object.keys(errors).length > 0) return { errors };
  return {
    data: {
      repoUrl: `https://github.com/${repo.owner}/${repo.repo}`,
      liveUrl: liveUrl?.toString() ?? null,
      notes: notes || null,
    },
  };
}
