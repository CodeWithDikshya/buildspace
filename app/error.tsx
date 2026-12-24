"use client";

import { useEffect } from "react";
import { ErrorCard } from "@/components/common/error-card";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-md p-6">
      <ErrorCard message="Something went wrong on this page." onRetry={reset} />
    </main>
  );
}
