"use client";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, getStatusBadgeVariant, formatDate } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";

interface EmployeeRow {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  status: string;
  startDate: string;
}

const data: EmployeeRow[] = [
  { id: "1", name: "John Smith", email: "john@company.com", department: "Engineering", position: "Senior Developer", status: "active", startDate: "2023-03-15" },
  { id: "2", name: "Jane Doe", email: "jane@company.com", department: "Design", position: "UX Lead", status: "active", startDate: "2023-06-01" },
];

const columns: ColumnDef<EmployeeRow>[] = [
  { accessorKey: "name", header: "Employee", cell: ({ row }) => (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src="" />
        <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
      </Avatar>
      <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div>
    </div>
  )},
  { accessorKey: "department", header: "Department" },
  { accessorKey: "position", header: "Position" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge> },
  { accessorKey: "startDate", header: "Start Date", cell: ({ row }) => formatDate(row.original.startDate) },
];

export function EmployeeTable() {
  return <DataTable columns={columns} data={data} searchKey="name" searchPlaceholder="Search employees..." />;
}
