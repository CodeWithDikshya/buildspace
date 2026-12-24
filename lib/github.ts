import { parseGitHubRepo } from "@/lib/submission";

/**
 * False only when GitHub says the repo isn't there (missing or private).
 * If GitHub is slow, down or rate-limiting us, the learner isn't blocked.
 */
export async function repoIsPublic(repoUrl: string): Promise<boolean> {
  const parsed = parseGitHubRepo(repoUrl);
  if (!parsed) return false;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      {
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(4000),
        cache: "no-store",
      }
    );
    return res.status !== 404;
  } catch {
    return true;
  }
}
