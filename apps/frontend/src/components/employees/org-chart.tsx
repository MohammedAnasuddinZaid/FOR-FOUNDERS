"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/utils";

interface OrgNode {
  id: string;
  name: string;
  position: string;
  avatar?: string;
  children?: OrgNode[];
}

const orgData: OrgNode = {
  id: "ceo",
  name: "Sarah Johnson",
  position: "CEO",
  children: [
    { id: "vp-eng", name: "Mike Chen", position: "VP Engineering", children: [
      { id: "eng-1", name: "John Smith", position: "Senior Developer" },
      { id: "eng-2", name: "Lisa Park", position: "Developer" },
    ]},
    { id: "vp-design", name: "Anna Williams", position: "VP Design", children: [
      { id: "des-1", name: "Jane Doe", position: "UX Lead" },
    ]},
    { id: "vp-people", name: "David Brown", position: "VP People", children: [
      { id: "hr-1", name: "Sarah Williams", position: "HR Manager" },
    ]},
  ],
};

function OrgNodeCard({ node }: { node: OrgNode }) {
  return (
    <div className="flex flex-col items-center">
      <Card className="w-40 text-center hover:shadow-md transition-shadow">
        <CardContent className="p-3">
          <Avatar className="h-8 w-8 mx-auto mb-1">
            <AvatarImage src={node.avatar} />
            <AvatarFallback className="text-xs">{getInitials(node.name)}</AvatarFallback>
          </Avatar>
          <p className="text-xs font-medium truncate">{node.name}</p>
          <p className="text-[10px] text-muted-foreground truncate">{node.position}</p>
        </CardContent>
      </Card>
      {node.children && (
        <>
          <div className="w-px h-4 bg-border" />
          <div className="flex gap-4 relative">
            <div className="absolute top-0 left-1/4 right-1/4 h-px bg-border" />
            {node.children.map((child) => (
              <div key={child.id} className="pt-4">
                <OrgNodeCard node={child} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function OrgChart() {
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Organization Chart</CardTitle></CardHeader>
      <CardContent className="overflow-x-auto">
        <div className="flex justify-center min-w-[600px] py-8">
          <OrgNodeCard node={orgData} />
        </div>
      </CardContent>
    </Card>
  );
}
