import { NextResponse } from "next/server";
import { db } from "@/components/schema/drizzle";
import { certificates } from "@/components/schema";
import { desc, eq } from "drizzle-orm";
import { withUser } from "@/lib/api";

// GET /api/user/certificates — certificates the user has earned
export async function GET() {
  return withUser("CERTIFICATES_GET", async (user) =>
    NextResponse.json(
      await db.query.certificates.findMany({
        where: eq(certificates.userId, user.id),
        orderBy: [desc(certificates.issuedAt)],
        columns: { id: true, courseTitle: true, issuedAt: true },
      })
    )
  );
}
