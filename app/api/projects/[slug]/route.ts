import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/components/schema/drizzle";
import { projectSubmissions } from "@/components/schema";
import { and, count, desc, eq, ne } from "drizzle-orm";
import { findProject } from "@/content/projects";
import { jsonError, withUser } from "@/lib/api";

const GALLERY_SIZE = 12;

// GET /api/projects/:slug — the brief, my submission and other learners' work
export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/projects/[slug]">
) {
  const { slug } = await ctx.params;

  return withUser("PROJECT_GET", async (user) => {
    const project = findProject(slug);
    if (!project) return jsonError("Project not found", 404);

    const forProject = eq(projectSubmissions.projectSlug, slug);
    const [mine, others, [total]] = await Promise.all([
      db.query.projectSubmissions.findFirst({
        where: and(forProject, eq(projectSubmissions.userId, user.id)),
      }),
      db.query.projectSubmissions.findMany({
        where: and(forProject, ne(projectSubmissions.userId, user.id)),
        orderBy: [desc(projectSubmissions.createdAt)],
        limit: GALLERY_SIZE,
        with: { user: { columns: { name: true, username: true } } },
      }),
      db.select({ n: count() }).from(projectSubmissions).where(forProject),
    ]);

    return NextResponse.json({
      ...project,
      submissions: total?.n ?? 0,
      submitted: !!mine,
      mySubmission: mine ?? null,
      gallery: others.map((s) => ({
        id: s.id,
        repoUrl: s.repoUrl,
        liveUrl: s.liveUrl,
        notes: s.notes,
        createdAt: s.createdAt,
        learner: s.user.username ?? s.user.name ?? "Learner",
      })),
    });
  });
}
