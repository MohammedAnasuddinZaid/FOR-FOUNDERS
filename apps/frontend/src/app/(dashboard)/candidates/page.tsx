"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, MoreHorizontal, Eye, Edit, Star, Mail, Phone, MapPin } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getInitials, formatDate, getStatusBadgeVariant } from "@/lib/utils";
import Link from "next/link";

interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  status: string;
  match: number;
  appliedDate: string;
  avatar: string;
}

const candidates: Candidate[] = [
  { id: "1", name: "Alice Johnson", email: "alice@email.com", phone: "+1 555-0101", position: "Senior Frontend Developer", status: "interviewing", match: 95, appliedDate: "2024-01-12", avatar: "" },
  { id: "2", name: "Bob Smith", email: "bob@email.com", phone: "+1 555-0102", position: "UX Designer", status: "screening", match: 88, appliedDate: "2024-01-11", avatar: "" },
  { id: "3", name: "Carol Davis", email: "carol@email.com", phone: "+1 555-0103", position: "Product Manager", status: "new", match: 72, appliedDate: "2024-01-10", avatar: "" },
  { id: "4", name: "David Wilson", email: "david@email.com", phone: "+1 555-0104", position: "DevOps Engineer", status: "offered", match: 91, appliedDate: "2024-01-08", avatar: "" },
  { id: "5", name: "Eve Martinez", email: "eve@email.com", phone: "+1 555-0105", position: "Senior Frontend Developer", status: "rejected", match: 45, appliedDate: "2024-01-05", avatar: "" },
];

const columns: ColumnDef<Candidate>[] = [
  { accessorKey: "name", header: "Candidate", cell: ({ row }) => (
    <div className="flex items-center gap-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src={row.original.avatar} />
        <AvatarFallback>{getInitials(row.original.name)}</AvatarFallback>
      </Avatar>
      <div>
        <Link href={`/dashboard/candidates/${row.original.id}`} className="font-medium hover:text-primary">{row.original.name}</Link>
        <p className="text-xs text-muted-foreground">{row.original.email}</p>
      </div>
    </div>
  )},
  { accessorKey: "position", header: "Position" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => (
    <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge>
  )},
  { accessorKey: "match", header: "Match", cell: ({ row }) => (
    <div className="flex items-center gap-2">
      <div className="h-2 w-20 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full bg-primary" style={{ width: `${row.original.match}%` }} />
      </div>
      <span className="text-xs font-medium">{row.original.match}%</span>
    </div>
  )},
  { accessorKey: "appliedDate", header: "Applied", cell: ({ row }) => formatDate(row.original.appliedDate) },
  { id: "actions", cell: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm"><MoreHorizontal className="h-4 w-4" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" /> View Profile</DropdownMenuItem>
        <DropdownMenuItem><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
        <DropdownMenuItem><Mail className="mr-2 h-4 w-4" /> Send Email</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem><Star className="mr-2 h-4 w-4" /> Add to Talent Pool</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )},
];

export default function CandidatesPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Candidates</h1>
          <p className="text-muted-foreground">Track and manage job applicants</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Add Candidate</Button>
      </motion.div>

      <Card>
        <CardContent className="p-6">
          <DataTable columns={columns} data={candidates} searchKey="name" searchPlaceholder="Search candidates..." />
        </CardContent>
      </Card>
    </div>
  );
}
