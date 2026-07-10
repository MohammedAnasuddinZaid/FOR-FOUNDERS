"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DataTable } from "@/components/shared/data-table";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, MoreHorizontal, Users, UserPlus, UserMinus, TrendingUp } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getInitials, formatDate, getStatusBadgeVariant } from "@/lib/utils";
import Link from "next/link";

interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  status: string;
  startDate: string;
  avatar: string;
}

const employees: Employee[] = [
  { id: "1", name: "John Smith", email: "john@company.com", department: "Engineering", position: "Senior Developer", status: "active", startDate: "2023-03-15", avatar: "" },
  { id: "2", name: "Jane Doe", email: "jane@company.com", department: "Design", position: "UX Lead", status: "active", startDate: "2023-06-01", avatar: "" },
  { id: "3", name: "Mike Johnson", email: "mike@company.com", department: "Engineering", position: "DevOps Engineer", status: "onboarding", startDate: "2024-01-10", avatar: "" },
  { id: "4", name: "Sarah Williams", email: "sarah@company.com", department: "People", position: "HR Manager", status: "active", startDate: "2022-11-20", avatar: "" },
  { id: "5", name: "Alex Brown", email: "alex@company.com", department: "Marketing", position: "Marketing Lead", status: "inactive", startDate: "2023-09-05", avatar: "" },
];

const columns: ColumnDef<Employee>[] = [
  { accessorKey: "name", header: "Employee", cell: ({ row }) => (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src={row.original.avatar} />
        <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
      </Avatar>
      <div>
        <Link href={`/dashboard/employees/${row.original.id}`} className="font-medium hover:text-primary">{row.original.name}</Link>
        <p className="text-xs text-muted-foreground">{row.original.email}</p>
      </div>
    </div>
  )},
  { accessorKey: "department", header: "Department" },
  { accessorKey: "position", header: "Position" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => (
    <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge>
  )},
  { accessorKey: "startDate", header: "Start Date", cell: ({ row }) => formatDate(row.original.startDate) },
  { id: "actions", cell: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem><Link href="#">View Profile</Link></DropdownMenuItem>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive">Deactivate</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )},
];

export default function EmployeesPage() {
  const stats = [
    { title: "Total Employees", value: 248, change: 8, icon: Users, trend: "up" as const },
    { title: "Active", value: 235, change: 12, icon: UserPlus, trend: "up" as const },
    { title: "Onboarding", value: 8, icon: UserPlus, trend: "neutral" as const },
    { title: "Turnover Rate", value: "3.2%", change: -0.5, icon: TrendingUp, trend: "down" as const },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Employees</h1>
          <p className="text-muted-foreground">Manage your workforce</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Add Employee</Button>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => <StatsCard key={stat.title} {...stat} delay={i * 0.1} />)}
      </div>

      <Card>
        <CardContent className="p-6">
          <DataTable columns={columns} data={employees} searchKey="name" searchPlaceholder="Search employees..." />
        </CardContent>
      </Card>
    </div>
  );
}
