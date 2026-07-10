"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CalendarCheck,
  FileCheck,
  Clock,
  Umbrella,
  TrendingUp,
  GraduationCap,
  BarChart3,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const menuItems = [
  { title: "Overview", href: "/dashboard/overview", icon: LayoutDashboard },
  { title: "Recruitment", href: "/dashboard/recruitment", icon: Briefcase },
  { title: "Candidates", href: "/dashboard/candidates", icon: Users },
  { title: "Employees", href: "/dashboard/employees", icon: Users },
  { title: "Interviews", href: "/dashboard/interviews", icon: CalendarCheck },
  { title: "Offers", href: "/dashboard/offers", icon: FileCheck },
  { title: "Attendance", href: "/dashboard/attendance", icon: Clock },
  { title: "Leave", href: "/dashboard/leave", icon: Umbrella },
  { title: "Performance", href: "/dashboard/performance", icon: TrendingUp },
  { title: "Learning", href: "/dashboard/learning", icon: GraduationCap },
  { title: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { title: "Settings", href: "/dashboard/settings", icon: Settings },
  { title: "Admin", href: "/dashboard/admin", icon: Shield },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300",
        sidebarCollapsed ? "w-[60px]" : "w-[240px]"
      )}
    >
      <div className={cn("flex h-14 items-center border-b border-sidebar-border px-4", sidebarCollapsed && "justify-center")}>
        {!sidebarCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
            <Sparkles className="h-5 w-5 text-primary" />
            <span>NexusHR</span>
          </Link>
        )}
        {sidebarCollapsed && (
          <Link href="/dashboard">
            <Sparkles className="h-5 w-5 text-primary" />
          </Link>
        )}
      </div>

      <ScrollArea className="flex-1 py-2">
        <TooltipProvider delayDuration={0}>
          <nav className={cn("flex flex-col gap-1", sidebarCollapsed ? "px-2" : "px-3")}>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

              if (sidebarCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex h-9 w-full items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-sidebar-accent",
                          isActive && "bg-sidebar-accent text-primary"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">{item.title}</TooltipContent>
                  </Tooltip>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-sidebar-accent",
                    isActive && "bg-sidebar-accent text-primary"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </TooltipProvider>
      </ScrollArea>

      <div className="border-t border-sidebar-border p-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-full text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
    </aside>
  );
}
