import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock, Star } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface CourseCardProps {
  id: string;
  title: string;
  description?: string | null;
  thumbnail?: string | null;
  /** Duration in minutes */
  duration: number;
  points: number;
  /** 0–100; omit when the user isn't enrolled */
  progress?: number;
  className?: string;
}

function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function CourseCard({
  id,
  title,
  description,
  thumbnail,
  duration,
  points,
  progress,
  className,
}: CourseCardProps) {
  return (
    <Link href={`/courses/${id}`} className="block">
      <Card
        className={cn(
          "group overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
          className
        )}
      >
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="absolute inset-0 object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <BookOpen className="size-10" />
            </div>
          )}
        </div>

        <CardContent className="pt-4">
          <h3 className="mb-2 line-clamp-1 text-lg font-semibold">{title}</h3>
          {description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {description}
            </p>
          )}

          {typeof progress === "number" && (
            <div className="mt-4 space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between pb-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-4" />
            {formatDuration(duration)}
          </span>
          <span className="flex items-center gap-1">
            <Star className="size-4 fill-yellow-400 text-yellow-400" />
            {points} pts
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export default CourseCard;
