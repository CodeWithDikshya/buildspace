import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { projectSubmissions } from "@/components/schema";
import { count, eq } from "drizzle-orm";
import { PROJECTS } from "@/content/projects";
import { withUser } from "@/lib/api";

// GET /api/projects — every project, with how many learners have built it
export async function GET() {
  return withUser("PROJECTS_GET", async (user) => {
    const [counts, mine] = await Promise.all([
      db
        .select({ slug: projectSubmissions.projectSlug, n: count() })
        .from(projectSubmissions)
        .groupBy(projectSubmissions.projectSlug),
      db.query.projectSubmissions.findMany({
        where: eq(projectSubmissions.userId, user.id),
        columns: { projectSlug: true },
      }),
    ]);
    const countBySlug = new Map(counts.map((c) => [c.slug, c.n]));
    const mySlugs = new Set(mine.map((s) => s.projectSlug));

    return NextResponse.json(
      PROJECTS.map(({ slug, title, summary, difficulty, points, hours, skills }) => ({
        slug,
        title,
        summary,
        difficulty,
        points,
        hours,
        skills,
        submissions: countBySlug.get(slug) ?? 0,
        submitted: mySlugs.has(slug),
      }))
    );
  });
}
