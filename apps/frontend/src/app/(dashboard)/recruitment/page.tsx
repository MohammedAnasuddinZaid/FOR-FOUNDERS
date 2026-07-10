"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/shared/data-table";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Search, Briefcase, Users, CalendarCheck, TrendingUp, MoreHorizontal, Eye, Edit, Archive, Copy } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

const stats = [
  { title: "Active Jobs", value: 18, change: 12, icon: Briefcase, trend: "up" as const },
  { title: "Total Candidates", value: 847, change: 28, icon: Users, trend: "up" as const },
  { title: "Interviews Scheduled", value: 45, change: 8, icon: CalendarCheck, trend: "up" as const },
  { title: "Acceptance Rate", value: "76%", change: 5, icon: TrendingUp, trend: "up" as const },
];

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  status: string;
  candidates: number;
  interviews: number;
  createdAt: string;
}

const jobs: Job[] = [
  { id: "1", title: "Senior Frontend Developer", department: "Engineering", location: "Remote", type: "Full-time", status: "published", candidates: 24, interviews: 8, createdAt: "2024-01-10" },
  { id: "2", title: "UX Designer", department: "Design", location: "New York", type: "Full-time", status: "published", candidates: 18, interviews: 5, createdAt: "2024-01-08" },
  { id: "3", title: "Product Manager", department: "Product", location: "San Francisco", type: "Full-time", status: "draft", candidates: 0, interviews: 0, createdAt: "2024-01-05" },
  { id: "4", title: "DevOps Engineer", department: "Engineering", location: "Remote", type: "Contract", status: "published", candidates: 12, interviews: 3, createdAt: "2024-01-03" },
  { id: "5", title: "HR Coordinator", department: "People", location: "London", type: "Full-time", status: "closed", candidates: 32, interviews: 10, createdAt: "2023-12-20" },
];

const columns: ColumnDef<Job>[] = [
  { accessorKey: "title", header: "Job Title", cell: ({ row }) => (
    <div>
      <Link href={`/dashboard/recruitment/${row.original.id}`} className="font-medium hover:text-primary">{row.original.title}</Link>
      <p className="text-xs text-muted-foreground">{row.original.department} · {row.original.location}</p>
    </div>
  )},
  { accessorKey: "type", header: "Type", cell: ({ row }) => (
    <Badge variant="secondary" size="sm">{row.original.type}</Badge>
  )},
  { accessorKey: "status", header: "Status", cell: ({ row }) => {
    const variant = row.original.status === "published" ? "success" : row.original.status === "draft" ? "secondary" : "destructive";
    return <Badge variant={variant} size="sm">{row.original.status}</Badge>;
  }},
  { accessorKey: "candidates", header: "Candidates" },
  { accessorKey: "interviews", header: "Interviews" },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => formatDate(row.original.createdAt) },
  { id: "actions", cell: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" /> View</DropdownMenuItem>
        <DropdownMenuItem><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
        <DropdownMenuItem><Copy className="mr-2 h-4 w-4" /> Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive"><Archive className="mr-2 h-4 w-4" /> Archive</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )},
];

export default function RecruitmentPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recruitment</h1>
          <p className="text-muted-foreground">Manage job postings and recruitment pipeline</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Create Job</Button>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => <StatsCard key={stat.title} {...stat} delay={i * 0.1} />)}
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="drafts">Drafts</TabsTrigger>
          <TabsTrigger value="closed">Closed</TabsTrigger>
          <TabsTrigger value="all">All Jobs</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          <Card>
            <CardContent className="p-6">
              <DataTable columns={columns} data={jobs.filter(j => j.status === "published")} searchKey="title" searchPlaceholder="Search jobs..." />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drafts" className="mt-4">
          <Card>
            <CardContent className="p-6">
              <DataTable columns={columns} data={jobs.filter(j => j.status === "draft")} searchKey="title" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="mt-4">
          <Card>
            <CardContent className="p-6">
              <DataTable columns={columns} data={jobs} searchKey="title" searchPlaceholder="Search jobs..." />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
