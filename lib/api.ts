import { connection, NextResponse } from "next/server";
import { getCurrentUser, type CurrentUser } from "@/lib/user";

export function jsonError(message: string, status: number, extra?: object) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

/**
 * Runs an API route for the signed-in user. Every route gets the same
 * handling: 401 when signed out, and a logged 500 when something breaks.
 */
export async function withUser(
  label: string,
  handler: (user: CurrentUser) => Promise<Response>
): Promise<Response> {
  await connection(); // user-specific, so never prerender
  try {
    const user = await getCurrentUser();
    if (!user) return jsonError("Please sign in to continue", 401);
    return await handler(user);
  } catch (error) {
    console.error(`[${label}]`, error);
    return jsonError("Something went wrong. Please try again.", 500);
  }
}

/** Request body as JSON, or null when it's missing or malformed. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
