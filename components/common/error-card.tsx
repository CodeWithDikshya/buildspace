import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function ErrorCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card role="alert">
      <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
        <AlertCircle className="size-8 text-red-500" />
        <p className="text-gray-700 dark:text-gray-300">{message}</p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
