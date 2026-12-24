import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import { projectSubmissions } from "@/components/schema";
import { and, eq } from "drizzle-orm";
import { findProject } from "@/content/projects";
import { jsonError, readJson, withUser } from "@/lib/api";
import { awardPoints, checkAchievements, updateStreak } from "@/lib/gamification";
import { repoIsPublic } from "@/lib/github";
import { validateSubmission } from "@/lib/submission";

// PUT /api/projects/:slug/submission — submit a project, or edit it later.
// XP is paid for the first submission only.
export async function PUT(
  req: NextRequest,
  ctx: RouteContext<"/api/projects/[slug]/submission">
) {
  const { slug } = await ctx.params;

  return withUser("SUBMISSION_PUT", async (user) => {
    const project = findProject(slug);
    if (!project) return jsonError("Project not found", 404);

    const result = validateSubmission(await readJson(req));
    if ("errors" in result) {
      return jsonError("Please fix the highlighted fields", 400, {
        errors: result.errors,
      });
    }
    if (!(await repoIsPublic(result.data.repoUrl))) {
      return jsonError("Please fix the highlighted fields", 400, {
        errors: { repoUrl: "GitHub can't find this repo. Is it public?" },
      });
    }

    const [created] = await db
      .insert(projectSubmissions)
      .values({ userId: user.id, projectSlug: slug, ...result.data })
      .onConflictDoNothing()
      .returning({ id: projectSubmissions.id });

    if (!created) {
      await db
        .update(projectSubmissions)
        .set({ ...result.data, updatedAt: new Date() })
        .where(
          and(
            eq(projectSubmissions.userId, user.id),
            eq(projectSubmissions.projectSlug, slug)
          )
        );
      return NextResponse.json({ created: false, pointsAwarded: 0 });
    }

    await awardPoints(user.id, project.points);
    await updateStreak(user.id);
    const newAchievements = await checkAchievements(user.id);
    return NextResponse.json(
      { created: true, pointsAwarded: project.points, newAchievements },
      { status: 201 }
    );
  });
}
