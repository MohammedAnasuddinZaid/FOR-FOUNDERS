"use client";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, getStatusBadgeVariant, formatDate } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Eye, Star } from "lucide-react";

interface CandidateRow {
  id: string;
  name: string;
  email: string;
  position: string;
  status: string;
  match: number;
  appliedDate: string;
}

const data: CandidateRow[] = [
  { id: "1", name: "Alice Johnson", email: "alice@email.com", position: "Senior Developer", status: "interviewing", match: 95, appliedDate: "2024-01-12" },
  { id: "2", name: "Bob Smith", email: "bob@email.com", position: "UX Designer", status: "screening", match: 88, appliedDate: "2024-01-11" },
  { id: "3", name: "Carol Davis", email: "carol@email.com", position: "Product Manager", status: "new", match: 72, appliedDate: "2024-01-10" },
];

const columns: ColumnDef<CandidateRow>[] = [
  { accessorKey: "name", header: "Candidate", cell: ({ row }) => (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src="" />
        <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
      </Avatar>
      <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.email}</p></div>
    </div>
  )},
  { accessorKey: "position", header: "Position" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge> },
  { accessorKey: "match", header: "Match", cell: ({ row }) => (
    <div className="flex items-center gap-2">
      <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full bg-primary" style={{ width: `${row.original.match}%` }} />
      </div>
      <span className="text-xs">{row.original.match}%</span>
    </div>
  )},
  { accessorKey: "appliedDate", header: "Applied", cell: ({ row }) => formatDate(row.original.appliedDate) },
  { id: "actions", cell: () => <Button variant="ghost" size="icon-sm"><Eye className="h-4 w-4" /></Button> },
];

export function CandidateTable() {
  return <DataTable columns={columns} data={data} searchKey="name" searchPlaceholder="Search candidates..." />;
}
