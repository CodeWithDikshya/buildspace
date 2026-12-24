"use client";

import { useUser } from "@clerk/nextjs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/fetcher";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const userId = user?.id;
  const previousUserId = useRef<string | undefined>(undefined);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            // Retry network and server trouble. A 404 or 401 won't change.
            retry: (failures, error) =>
              failures < 2 &&
              !(error instanceof ApiError && error.status < 500),
          },
        },
      })
  );

  // When someone else signs in, drop the previous person's data
  useEffect(() => {
    if (!userId) return;
    if (previousUserId.current && previousUserId.current !== userId) {
      queryClient.clear();
    }
    previousUserId.current = userId;
  }, [userId, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
