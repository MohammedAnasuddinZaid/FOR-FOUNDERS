"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getInitials, formatDate } from "@/lib/utils";
import { Mail, Phone, MapPin, Calendar, Briefcase, Edit } from "lucide-react";

interface EmployeeProfileProps {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatar?: string;
    department: string;
    position: string;
    status: string;
    startDate: string;
    location?: string;
    manager?: { name: string };
    skills: string[];
  };
}

export function EmployeeProfile({ employee }: EmployeeProfileProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={employee.avatar} />
                <AvatarFallback className="text-lg">{getInitials(`${employee.firstName} ${employee.lastName}`)}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-bold">{employee.firstName} {employee.lastName}</h2>
                <p className="text-muted-foreground">{employee.position} · {employee.department}</p>
                <Badge variant={employee.status === "active" ? "success" : "secondary"} size="sm" className="mt-1">{employee.status}</Badge>
              </div>
            </div>
            <Button variant="outline" size="sm"><Edit className="mr-2 h-4 w-4" /> Edit Profile</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <Tabs defaultValue="details">
            <TabsList className="px-6 pt-2">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            <TabsContent value="details" className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-sm text-muted-foreground">Email</p><p className="flex items-center gap-2"><Mail className="h-3 w-3" />{employee.email}</p></div>
                <div><p className="text-sm text-muted-foreground">Phone</p><p className="flex items-center gap-2"><Phone className="h-3 w-3" />{employee.phone ?? "-"}</p></div>
                <div><p className="text-sm text-muted-foreground">Location</p><p className="flex items-center gap-2"><MapPin className="h-3 w-3" />{employee.location ?? "-"}</p></div>
                <div><p className="text-sm text-muted-foreground">Start Date</p><p className="flex items-center gap-2"><Calendar className="h-3 w-3" />{formatDate(employee.startDate)}</p></div>
                <div><p className="text-sm text-muted-foreground">Manager</p><p>{employee.manager?.name ?? "-"}</p></div>
                <div><p className="text-sm text-muted-foreground">Department</p><p className="flex items-center gap-2"><Briefcase className="h-3 w-3" />{employee.department}</p></div>
              </div>
              <div><p className="text-sm text-muted-foreground mb-2">Skills</p><div className="flex flex-wrap gap-2">{employee.skills.map((s) => <Badge key={s} variant="secondary" size="sm">{s}</Badge>)}</div></div>
            </TabsContent>
            <TabsContent value="documents" className="p-6 text-center text-muted-foreground">No documents uploaded</TabsContent>
            <TabsContent value="history" className="p-6 text-center text-muted-foreground">No history available</TabsContent>
          </Tabs>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" size="sm" className="w-full justify-start"><Mail className="mr-2 h-4 w-4" /> Send Email</Button>
            <Button variant="outline" size="sm" className="w-full justify-start"><Calendar className="mr-2 h-4 w-4" /> Schedule Meeting</Button>
            <Button variant="outline" size="sm" className="w-full justify-start"><Briefcase className="mr-2 h-4 w-4" /> Assign Task</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
