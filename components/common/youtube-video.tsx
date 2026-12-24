/** Pulls the video id out of any common YouTube link. */
export function getYouTubeId(url: string | null) {
  const match = url?.match(
    /(?:youtu\.be\/|\/embed\/|\/shorts\/|\/live\/|[?&]v=)([\w-]{11})(?![\w-])/
  );
  return match?.[1] ?? null;
}

export function YouTubeVideo({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
      title={title}
      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      className="aspect-video w-full rounded-lg bg-gray-900"
    />
  );
}
