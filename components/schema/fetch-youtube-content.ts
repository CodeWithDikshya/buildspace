import { google, youtube_v3 } from "googleapis";
import * as dotenv from "dotenv";
import { db } from "./drizzle";
import { courses, lessons } from "./index";
import { eq } from "drizzle-orm";

dotenv.config({ path: ".env" });

const youtube = google.youtube({
  version: "v3",
  auth: process.env.YOUTUBE_API_KEY,
});

// CONFIGURATION
const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;
const BATCH_SIZE = 50;

// Calculate estimated total duration (assuming ~15 min per video)
function estimateDuration(videoCount: number): number {
  return videoCount * 15; // minutes
}

// Points a student earns for finishing the course
function calculatePoints(difficulty: string, videoCount: number): number {
  const basePoints =
    difficulty === "beginner" ? 500 : difficulty === "intermediate" ? 750 : 1000;
  return basePoints + videoCount * 10;
}

// Guess difficulty from the playlist title
function getDifficulty(title: string): "beginner" | "intermediate" | "advanced" {
  const t = title.toLowerCase();
  if (t.includes("advanced") || t.includes("master")) return "advanced";
  if (t.includes("intermediate") || t.includes("project")) return "intermediate";
  return "beginner";
}

// Fetch all the playlists from the channel
async function fetchChannelPlaylists() {
  if (!CHANNEL_ID) {
    throw new Error("YOUTUBE_CHANNEL_ID is not set in .env");
  }
  console.log("🔍 Fetching playlists from channel...");

  let allPlaylists: youtube_v3.Schema$Playlist[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const response: { data: youtube_v3.Schema$PlaylistListResponse } =
      await youtube.playlists.list({
        part: ["snippet", "contentDetails"],
        channelId: CHANNEL_ID,
        maxResults: BATCH_SIZE,
        pageToken: pageToken,
      });

    const playlists = response.data.items || [];
    allPlaylists = [...allPlaylists, ...playlists];
    pageToken = response.data.nextPageToken || undefined;

    console.log(`   Found ${playlists.length} playlists...`);
  } while (pageToken);

  return allPlaylists;
}

// Fetch all videos in a playlist
async function fetchPlaylistVideos(playlistId: string, playlistTitle: string) {
  console.log(`   📥 Fetching videos for: ${playlistTitle}`);

  let allVideos: youtube_v3.Schema$PlaylistItem[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const response: { data: youtube_v3.Schema$PlaylistItemListResponse } =
      await youtube.playlistItems.list({
        part: ["snippet", "contentDetails"],
        playlistId: playlistId,
        maxResults: BATCH_SIZE,
        pageToken: pageToken,
      });

    const videos = response.data.items || [];
    allVideos = [...allVideos, ...videos];
    pageToken = response.data.nextPageToken || undefined;
  } while (pageToken);

  // Remove private / deleted videos
  allVideos = allVideos.filter((v) => {
    const title = v.snippet?.title;
    return title !== "Private video" && title !== "Deleted video";
  });

  console.log(`   Found ${allVideos.length} videos`);
  return allVideos;
}

// Seed courses into database
async function seedCoursesFromPlaylists() {
  console.log("🚀 Starting YouTube content import...\n");

  const playlists = await fetchChannelPlaylists();

  // Filter out system playlists
  const coursePlaylists = playlists.filter((playlist) => {
    const title = playlist.snippet?.title || "";
    const isSystemPlaylist =
      title === "Uploads" || title === "Liked videos" || title === "Favorites";
    return !isSystemPlaylist;
  });

  console.log(`📚 Processing ${coursePlaylists.length} course playlists...\n`);

  let coursesAdded = 0;
  let lessonsAdded = 0;

  // Process each playlist as a course
  for (const playlist of coursePlaylists) {
    const snippet = playlist.snippet;
    if (!playlist.id || !snippet?.title) continue;

    // Skip playlists already imported (safe to re-run the script)
    const existing = await db
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.title, snippet.title))
      .limit(1);
    if (existing.length > 0) {
      console.log(`   ⏭️ Already imported: ${snippet.title}\n`);
      continue;
    }

    const videos = await fetchPlaylistVideos(playlist.id, snippet.title);
    if (videos.length === 0) {
      console.log("   ⚠️ No videos, skipping\n");
      continue;
    }

    const difficulty = getDifficulty(snippet.title);

    // 1) Save the playlist as a course
    const [course] = await db
      .insert(courses)
      .values({
        title: snippet.title,
        description: snippet.description || "",
        thumbnail:
          snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url || "",
        duration: estimateDuration(videos.length),
        points: calculatePoints(difficulty, videos.length),
        difficulty,
      })
      .returning();

    coursesAdded++;

    // 2) Save every video as a lesson of that course
    const lessonValues = videos.map((video, index) => {
      const videoId = video.contentDetails?.videoId;
      return {
        courseId: course.id,
        title: video.snippet?.title || `Lesson ${index + 1}`,
        content: video.snippet?.description || "",
        videoUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null,
        order: index + 1,
      };
    });

    await db.insert(lessons).values(lessonValues);
    lessonsAdded += lessonValues.length;

    console.log(`   ✅ Added ${videos.length} lessons\n`);
  }

  console.log("✨ Import complete!");
  console.log(`   📚 Courses added: ${coursesAdded}`);
  console.log(`   🎬 Lessons added: ${lessonsAdded}`);
}

// Run the import
seedCoursesFromPlaylists()
  .then(() => {
    console.log("\n✅ YouTube content import finished!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Import failed:", error);
    process.exit(1);
  });