"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ColumnDef } from "@tanstack/react-table";
import { TrendingUp, Star, Target, Users } from "lucide-react";
import { formatDate, getStatusBadgeVariant } from "@/lib/utils";

interface ReviewItem {
  id: string;
  employee: string;
  reviewer: string;
  period: string;
  rating: number;
  status: string;
}

const data: ReviewItem[] = [
  { id: "1", employee: "John Smith", reviewer: "VP Engineering", period: "Q4 2023", rating: 4.5, status: "completed" },
  { id: "2", employee: "Jane Doe", reviewer: "Design Director", period: "Q4 2023", rating: 4.8, status: "completed" },
  { id: "3", employee: "Mike Johnson", reviewer: "VP Engineering", period: "Q1 2024", rating: 0, status: "pending" },
  { id: "4", employee: "Sarah Williams", reviewer: "HR Director", period: "Q1 2024", rating: 0, status: "draft" },
];

const columns: ColumnDef<ReviewItem>[] = [
  { accessorKey: "employee", header: "Employee" },
  { accessorKey: "reviewer", header: "Reviewer" },
  { accessorKey: "period", header: "Period" },
  { accessorKey: "rating", header: "Rating", cell: ({ row }) => row.original.rating > 0 ? (
    <div className="flex items-center gap-1"><Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />{row.original.rating}</div>
  ) : "-" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge> },
];

export default function PerformancePage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight">Performance Reviews</h1>
        <p className="text-muted-foreground">Manage performance evaluations and goals</p>
      </motion.div>
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard title="Avg. Rating" value="4.2" icon={Star} trend="up" />
        <StatsCard title="Completed" value={48} icon={Target} trend="up" />
        <StatsCard title="In Progress" value={12} icon={TrendingUp} trend="neutral" />
        <StatsCard title="Pending" value={8} icon={Users} trend="neutral" />
      </div>
      <Card><CardContent className="p-6">
        <DataTable columns={columns} data={data} searchKey="employee" searchPlaceholder="Search reviews..." />
      </CardContent></Card>
    </div>
  );
}
