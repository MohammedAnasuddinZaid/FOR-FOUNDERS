"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Users, Key, Activity, Server, AlertTriangle, Settings2 } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastLogin: string;
}

const users: UserRow[] = [
  { id: "1", name: "John Smith", email: "john@company.com", role: "Admin", status: "active", lastLogin: "2024-01-15" },
  { id: "2", name: "Jane Doe", email: "jane@company.com", role: "HR Manager", status: "active", lastLogin: "2024-01-14" },
  { id: "3", name: "Mike Johnson", email: "mike@company.com", role: "Recruiter", status: "active", lastLogin: "2024-01-13" },
  { id: "4", name: "Sarah Williams", email: "sarah@company.com", role: "Manager", status: "inactive", lastLogin: "2024-01-01" },
];

const columns: ColumnDef<UserRow>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "role", header: "Role" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={row.original.status === "active" ? "success" : "secondary"}>{row.original.status}</Badge> },
  { accessorKey: "lastLogin", header: "Last Login", cell: ({ row }) => formatDate(row.original.lastLogin) },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight">Admin</h1>
        <p className="text-muted-foreground">System administration and configuration</p>
      </motion.div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />Users</TabsTrigger>
          <TabsTrigger value="roles"><Key className="mr-2 h-4 w-4" />Roles & Permissions</TabsTrigger>
          <TabsTrigger value="system"><Server className="mr-2 h-4 w-4" />System</TabsTrigger>
          <TabsTrigger value="audit"><Activity className="mr-2 h-4 w-4" />Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div><CardTitle>Users</CardTitle><CardDescription>Manage system users and access</CardDescription></Card>
              <Button><Users className="mr-2 h-4 w-4" />Invite User</Button>
            </CardHeader>
            <CardContent>
              <DataTable columns={columns} data={users} searchKey="name" searchPlaceholder="Search users..." />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="mt-4">
          <Card><CardContent className="p-6 space-y-4">
            {["Admin", "HR Manager", "Recruiter", "Manager", "Employee"].map((role) => (
              <div key={role} className="flex items-center justify-between p-4 rounded-lg border">
                <div><p className="font-medium">{role}</p><p className="text-sm text-muted-foreground">Default permissions for {role.toLowerCase()} role</p></div>
                <Button variant="outline" size="sm">Edit Permissions</Button>
              </div>
            ))}
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="system" className="mt-4">
          <Card><CardContent className="p-6 space-y-6">
            <div className="flex items-center justify-between"><div><Label>Maintenance Mode</Label><p className="text-sm text-muted-foreground">Disable all user access</p></div><Switch /></div>
            <div className="flex items-center justify-between"><div><Label>Allow Registration</Label><p className="text-sm text-muted-foreground">Enable self-registration</p></div><Switch defaultChecked /></div>
            <Separator />
            <div className="flex items-center justify-between"><div><Label>System Status</Label></div><Badge variant="success">All Systems Operational</Badge></div>
            <div className="flex items-center justify-between"><div><Label>Version</Label></div><span className="text-sm">v2.1.0</span></div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <Card><CardContent className="p-6 text-center text-muted-foreground">Audit log will appear here</CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
