import Link from "next/link";
import { CheckCircle, Clock, Star } from "lucide-react";
import { DifficultyBadge } from "@/components/common/difficulty-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { ProjectSummary } from "@/lib/types";

export function ProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group block h-full rounded-xl focus-visible:ring-3 focus-visible:ring-purple-500/60 focus-visible:outline-none"
    >
      <Card className="h-full transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
        <CardContent className="flex flex-1 flex-col">
          <div className="flex items-center justify-between gap-2">
            <DifficultyBadge difficulty={project.difficulty} />
            {project.submitted && (
              <span className="flex items-center gap-1 text-sm font-medium text-green-700">
                <CheckCircle className="size-4" /> Submitted
              </span>
            )}
          </div>
          <h2 className="mt-3 text-lg font-semibold">{project.title}</h2>
          <p className="mt-1 text-gray-600 dark:text-gray-400">{project.summary}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.skills.map((skill) => (
              <Badge key={skill} variant="outline">
                {skill}
              </Badge>
            ))}
          </div>
          <div className="mt-auto flex items-center justify-between pt-5 text-gray-600 dark:text-gray-400">
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" /> About {project.hours} h
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="size-4 fill-yellow-400 text-yellow-400" />
              {project.points} XP
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
