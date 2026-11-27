import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { QueryProvider } from "@/components/providers/query-provider";

function PageSpinner() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <QueryProvider>
      <div className="flex h-screen bg-gray-100 dark:bg-gray-950">
        {/* Sidebar reads the URL (usePathname), so it streams in at request time */}
        <Suspense fallback={<aside className="hidden md:flex w-64 border-r" />}>
          <DashboardSidebar />
        </Suspense>
        <div className="flex flex-1 flex-col overflow-hidden">
          <DashboardHeader />
          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <Suspense fallback={<PageSpinner />}>{children}</Suspense>
          </main>
        </div>
      </div>
    </QueryProvider>
  );
}
