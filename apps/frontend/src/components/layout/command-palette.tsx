"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/stores/ui-store";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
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
  Search,
  Plus,
  HelpCircle,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";

const pages = [
  { name: "Dashboard", href: "/dashboard/overview", icon: LayoutDashboard },
  { name: "Recruitment", href: "/dashboard/recruitment", icon: Briefcase },
  { name: "Candidates", href: "/dashboard/candidates", icon: Users },
  { name: "Employees", href: "/dashboard/employees", icon: Users },
  { name: "Interviews", href: "/dashboard/interviews", icon: CalendarCheck },
  { name: "Offers", href: "/dashboard/offers", icon: FileCheck },
  { name: "Attendance", href: "/dashboard/attendance", icon: Clock },
  { name: "Leave", href: "/dashboard/leave", icon: Umbrella },
  { name: "Performance", href: "/dashboard/performance", icon: TrendingUp },
  { name: "Learning", href: "/dashboard/learning", icon: GraduationCap },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
  { name: "Admin", href: "/dashboard/admin", icon: Shield },
];

const actions = [
  { name: "Create Job", icon: Plus, shortcut: "⌘N" },
  { name: "Add Candidate", icon: Plus, shortcut: "⌘⇧N" },
  { name: "Search", icon: Search, shortcut: "⌘S" },
  { name: "Help", icon: HelpCircle, shortcut: "⌘?" },
];

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const { theme, setTheme } = useTheme();

  const handleSelect = useCallback(
    (href: string) => {
      setCommandPaletteOpen(false);
      router.push(href);
    },
    [router, setCommandPaletteOpen]
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  return (
    <CommandDialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <CommandInput placeholder="Search pages, actions, or type a command..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pages.map((page) => (
            <CommandItem key={page.href} onSelect={() => handleSelect(page.href)}>
              <page.icon className="mr-2 h-4 w-4" />
              <span>{page.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          {actions.map((action) => (
            <CommandItem key={action.name}>
              <action.icon className="mr-2 h-4 w-4" />
              <span>{action.name}</span>
              {action.shortcut && (
                <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                  {action.shortcut}
                </kbd>
              )}
            </CommandItem>
          ))}
          <CommandItem onSelect={() => { setTheme(theme === "dark" ? "light" : "dark"); setCommandPaletteOpen(false); }}>
            {theme === "dark" ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
            <span>Toggle theme</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
