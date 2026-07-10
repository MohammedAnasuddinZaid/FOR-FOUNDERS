"use client";

import { motion } from "framer-motion";
import { StatsCard } from "@/components/dashboard/stats-card";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { AIInsights } from "@/components/dashboard/ai-insights";
import { RecruitmentChart } from "@/components/dashboard/charts/recruitment-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatRelativeTime, getInitials } from "@/lib/utils";
import {
  Users,
  Briefcase,
  CalendarCheck,
  TrendingUp,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const stats = [
  { title: "Total Employees", value: 248, change: 12, changeLabel: "vs last month", icon: Users, trend: "up" as const, delay: 0 },
  { title: "Open Positions", value: 18, change: -3, changeLabel: "vs last month", icon: Briefcase, trend: "down" as const, delay: 0.1 },
  { title: "Interviews Today", value: 12, change: 8, changeLabel: "vs yesterday", icon: CalendarCheck, trend: "up" as const, delay: 0.2 },
  { title: "Time-to-Hire", value: "14d", change: -23, changeLabel: "vs last quarter", icon: Clock, trend: "up" as const, delay: 0.3 },
];

const upcomingInterviews = [
  { id: "1", candidate: "Alice Johnson", position: "Senior Developer", time: "10:00 AM", type: "Technical", avatar: "" },
  { id: "2", candidate: "Bob Smith", position: "UX Designer", time: "2:00 PM", type: "Portfolio Review", avatar: "" },
  { id: "3", candidate: "Carol Davis", position: "Product Manager", time: "3:30 PM", type: "Behavioral", avatar: "" },
];

const tasks = [
  { id: "1", title: "Review 5 new applications", priority: "high", due: "Today" },
  { id: "2", title: "Prepare offer letter", priority: "medium", due: "Tomorrow" },
  { id: "3", title: "Schedule team standup", priority: "low", due: "This week" },
];

export default function DashboardOverview() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s your overview.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="premium" size="lg">
            <Sparkles className="mr-1 h-3 w-3" />
            AI Active
          </Badge>
          <Button>Quick Action</Button>
        </div>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <div className="lg:col-span-4 space-y-6">
          <RecruitmentChart />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Upcoming Interviews</CardTitle>
              <Link href="/dashboard/interviews">
                <Button variant="ghost" size="sm">View all <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {upcomingInterviews.map((interview) => (
                <div key={interview.id} className="flex items-center gap-4 px-6 py-3 hover:bg-muted/50 transition-colors border-t">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={interview.avatar} />
                    <AvatarFallback>{getInitials(interview.candidate)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{interview.candidate}</p>
                    <p className="text-xs text-muted-foreground">{interview.position} - {interview.type}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-medium">{interview.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <AIInsights />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Tasks</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 px-6 py-3 hover:bg-muted/50 transition-colors">
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground hover:text-primary cursor-pointer" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{task.title}</p>
                    </div>
                    <Badge
                      variant={task.priority === "high" ? "destructive" : task.priority === "medium" ? "warning" : "secondary"}
                      size="sm"
                    >
                      {task.priority}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{task.due}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <RecentActivity />
        </div>
      </div>
    </div>
  );
}
