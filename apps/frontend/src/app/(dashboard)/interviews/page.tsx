"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, MoreHorizontal, Calendar, Video, Phone, MapPin, Clock } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getInitials, formatDate, formatTime, getStatusBadgeVariant } from "@/lib/utils";

interface InterviewItem {
  id: string;
  candidate: string;
  position: string;
  type: string;
  date: string;
  time: string;
  interviewers: string;
  status: string;
}

const interviews: InterviewItem[] = [
  { id: "1", candidate: "Alice Johnson", position: "Senior Developer", type: "Technical", date: "2024-01-15", time: "10:00", interviewers: "John, Sarah", status: "scheduled" },
  { id: "2", candidate: "Bob Smith", position: "UX Designer", type: "Portfolio", date: "2024-01-15", time: "14:00", interviewers: "Jane", status: "scheduled" },
  { id: "3", candidate: "Carol Davis", position: "Product Manager", type: "Behavioral", date: "2024-01-14", time: "11:00", interviewers: "Mike, Lisa", status: "completed" },
  { id: "4", candidate: "David Wilson", position: "DevOps Engineer", type: "Technical", date: "2024-01-13", time: "15:30", interviewers: "Tom", status: "completed" },
  { id: "5", candidate: "Eve Martinez", position: "Senior Developer", type: "Final", date: "2024-01-12", time: "09:00", interviewers: "VP Eng, HR", status: "cancelled" },
];

const columns: ColumnDef<InterviewItem>[] = [
  { accessorKey: "candidate", header: "Candidate" },
  { accessorKey: "position", header: "Position" },
  { accessorKey: "type", header: "Type", cell: ({ row }) => <Badge variant="secondary" size="sm">{row.original.type}</Badge> },
  { accessorKey: "date", header: "Date", cell: ({ row }) => formatDate(row.original.date) },
  { accessorKey: "time", header: "Time", cell: ({ row }) => formatTime(`2000-01-01T${row.original.time}:00`) },
  { accessorKey: "interviewers", header: "Interviewers" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => (
    <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge>
  )},
];

export default function InterviewsPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Interviews</h1>
          <p className="text-muted-foreground">Schedule and manage interviews</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Schedule Interview</Button>
      </motion.div>

      <Card>
        <CardContent className="p-6">
          <DataTable columns={columns} data={interviews} searchKey="candidate" searchPlaceholder="Search interviews..." />
        </CardContent>
      </Card>
    </div>
  );
}
