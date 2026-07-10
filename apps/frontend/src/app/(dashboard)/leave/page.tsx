"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Umbrella, CheckCircle, XCircle, Clock, CalendarDays } from "lucide-react";
import { formatDate, getStatusBadgeVariant } from "@/lib/utils";

interface LeaveItem {
  id: string;
  employee: string;
  type: string;
  startDate: string;
  endDate: string;
  duration: number;
  status: string;
}

const data: LeaveItem[] = [
  { id: "1", employee: "John Smith", type: "Annual", startDate: "2024-02-01", endDate: "2024-02-05", duration: 5, status: "approved" },
  { id: "2", employee: "Jane Doe", type: "Sick", startDate: "2024-01-15", endDate: "2024-01-16", duration: 2, status: "approved" },
  { id: "3", employee: "Mike Johnson", type: "Personal", startDate: "2024-01-20", endDate: "2024-01-20", duration: 1, status: "pending" },
  { id: "4", employee: "Sarah Williams", type: "Annual", startDate: "2024-03-10", endDate: "2024-03-14", duration: 5, status: "pending" },
];

const columns: ColumnDef<LeaveItem>[] = [
  { accessorKey: "employee", header: "Employee" },
  { accessorKey: "type", header: "Type" },
  { accessorKey: "startDate", header: "Start", cell: ({ row }) => formatDate(row.original.startDate) },
  { accessorKey: "endDate", header: "End", cell: ({ row }) => formatDate(row.original.endDate) },
  { accessorKey: "duration", header: "Days", cell: ({ row }) => `${row.original.duration}d` },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge> },
];

export default function LeavePage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leave Management</h1>
          <p className="text-muted-foreground">Manage employee leave requests</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Request Leave</Button>
      </motion.div>
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard title="Pending" value={5} icon={Clock} trend="neutral" />
        <StatsCard title="Approved This Month" value={12} icon={CheckCircle} trend="up" />
        <StatsCard title="Rejected" value={2} icon={XCircle} trend="down" />
        <StatsCard title="Avg. Days" value={3.5} icon={CalendarDays} trend="neutral" />
      </div>
      <Card><CardContent className="p-6">
        <DataTable columns={columns} data={data} searchKey="employee" searchPlaceholder="Search leave requests..." />
      </CardContent></Card>
    </div>
  );
}
