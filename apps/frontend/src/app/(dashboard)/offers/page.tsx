"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, DollarSign, CheckCircle, XCircle, Clock } from "lucide-react";
import { formatDate, formatCurrency, getStatusBadgeVariant } from "@/lib/utils";

interface Offer {
  id: string;
  candidate: string;
  position: string;
  amount: number;
  status: string;
  expiresAt: string;
  createdAt: string;
}

const offers: Offer[] = [
  { id: "1", candidate: "Alice Johnson", position: "Senior Developer", amount: 150000, status: "sent", expiresAt: "2024-01-25", createdAt: "2024-01-15" },
  { id: "2", candidate: "Bob Smith", position: "UX Designer", amount: 120000, status: "accepted", expiresAt: "2024-01-20", createdAt: "2024-01-10" },
  { id: "3", candidate: "Carol Davis", position: "Product Manager", amount: 160000, status: "negotiating", expiresAt: "2024-01-28", createdAt: "2024-01-12" },
  { id: "4", candidate: "David Wilson", position: "DevOps Engineer", amount: 140000, status: "declined", expiresAt: "2024-01-18", createdAt: "2024-01-08" },
];

const columns: ColumnDef<Offer>[] = [
  { accessorKey: "candidate", header: "Candidate" },
  { accessorKey: "position", header: "Position" },
  { accessorKey: "amount", header: "Amount", cell: ({ row }) => formatCurrency(row.original.amount) },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={getStatusBadgeVariant(row.original.status)} size="sm">{row.original.status}</Badge> },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => formatDate(row.original.createdAt) },
  { accessorKey: "expiresAt", header: "Expires", cell: ({ row }) => formatDate(row.original.expiresAt) },
];

export default function OffersPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Offers</h1>
          <p className="text-muted-foreground">Manage offer letters and compensation</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Create Offer</Button>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatsCard title="Pending" value={8} icon={Clock} trend="neutral" />
        <StatsCard title="Accepted" value={24} change={15} icon={CheckCircle} trend="up" />
        <StatsCard title="Declined" value={6} change={-2} icon={XCircle} trend="down" />
        <StatsCard title="Avg. Salary" value="$138K" icon={DollarSign} trend="up" />
      </div>

      <Card><CardContent className="p-6">
        <DataTable columns={columns} data={offers} searchKey="candidate" searchPlaceholder="Search offers..." />
      </CardContent></Card>
    </div>
  );
}
