import { NavLinks } from "@/components/dashboard/nav-links";

export function DashboardSidebar() {
  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-white dark:bg-gray-900 border-r">
      <NavLinks />
    </aside>
  );
}
