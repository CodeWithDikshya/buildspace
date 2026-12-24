import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  beginner: "bg-green-100 text-green-800",
  intermediate: "bg-amber-100 text-amber-800",
  advanced: "bg-rose-100 text-rose-800",
};

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  return (
    <Badge
      className={cn(
        "capitalize",
        STYLES[difficulty] ?? "bg-gray-100 text-gray-800"
      )}
    >
      {difficulty}
    </Badge>
  );
}
