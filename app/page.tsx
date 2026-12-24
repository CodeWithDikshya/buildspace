import { Suspense } from "react";
import { connection } from "next/server";
import { count } from "drizzle-orm";
import { LandingPage } from "@/components/landing/landing-page";
import { db } from "@/components/schema/drizzle";
import { courses, lessons } from "@/components/schema";
import { PROJECTS } from "@/content/projects";

// Signed-in visitors never get here: proxy.ts sends them to the dashboard.
export default function Home() {
  return (
    <LandingPage
      stats={
        <Suspense fallback={<div className="h-14" />}>
          <Stats />
        </Suspense>
      }
    />
  );
}

/** Live counts from the database, so the numbers are always true. */
async function Stats() {
  await connection();
  const counts = await loadCounts();
  if (!counts || counts.courses === 0) return <div className="h-14" />;

  const items = [
    { label: "Courses", value: counts.courses },
    { label: "Lessons", value: counts.lessons },
    { label: "Projects", value: PROJECTS.length },
  ];
  return (
    <dl className="mx-auto grid max-w-md grid-cols-3 gap-6">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col-reverse">
          <dt className="text-sm text-gray-600">{item.label}</dt>
          <dd className="text-3xl font-bold text-gray-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

async function loadCounts() {
  try {
    const [[courseCount], [lessonCount]] = await Promise.all([
      db.select({ n: count() }).from(courses),
      db.select({ n: count() }).from(lessons),
    ]);
    return { courses: courseCount.n, lessons: lessonCount.n };
  } catch (error) {
    // The landing page should still open if the database is down
    console.error("[LANDING_STATS]", error);
    return null;
  }
}
