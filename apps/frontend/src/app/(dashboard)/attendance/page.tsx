"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ColumnDef } from "@tanstack/react-table";
import { Clock, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface AttendanceItem {
  id: string;
  employee: string;
  date: string;
  clockIn: string;
  clockOut: string;
  hours: number;
  status: string;
}

const data: AttendanceItem[] = [
  { id: "1", employee: "John Smith", date: "2024-01-15", clockIn: "08:55", clockOut: "17:30", hours: 8.5, status: "present" },
  { id: "2", employee: "Jane Doe", date: "2024-01-15", clockIn: "09:15", clockOut: "17:00", hours: 7.75, status: "late" },
  { id: "3", employee: "Mike Johnson", date: "2024-01-15", clockIn: "08:30", clockOut: "16:30", hours: 8, status: "present" },
  { id: "4", employee: "Sarah Williams", date: "2024-01-15", clockIn: "-", clockOut: "-", hours: 0, status: "absent" },
];

const columns: ColumnDef<AttendanceItem>[] = [
  { accessorKey: "employee", header: "Employee" },
  { accessorKey: "date", header: "Date", cell: ({ row }) => formatDate(row.original.date) },
  { accessorKey: "clockIn", header: "Clock In" },
  { accessorKey: "clockOut", header: "Clock Out" },
  { accessorKey: "hours", header: "Hours", cell: ({ row }) => `${row.original.hours}h` },
  { accessorKey: "status", header: "Status", cell: ({ row }) => (
    <Badge variant={row.original.status === "present" ? "success" : row.original.status === "late" ? "warning" : "destructive"} size="sm">{row.original.status}</Badge>
  )},
];

export default function AttendancePage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
        <p className="text-muted-foreground">Track employee attendance and time-off</p>
      </motion.div>
      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard title="Present Today" value={42} icon={CheckCircle} trend="up" />
        <StatsCard title="Late" value={3} icon={Clock} trend="down" />
        <StatsCard title="Absent" value={2} icon={XCircle} trend="neutral" />
        <StatsCard title="On Leave" value={5} icon={AlertTriangle} trend="neutral" />
      </div>
      <Card><CardContent className="p-6">
        <DataTable columns={columns} data={data} searchKey="employee" searchPlaceholder="Search attendance..." />
      </CardContent></Card>
    </div>
  );
}
