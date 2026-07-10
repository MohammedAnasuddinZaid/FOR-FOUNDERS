"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { motion } from "framer-motion";

const columns = [
  { id: "new", title: "New", items: [
    { id: "1", name: "Alice Johnson", position: "Senior Developer", match: 95 },
    { id: "2", name: "Bob Smith", position: "UX Designer", match: 88 },
  ]},
  { id: "screening", title: "Screening", items: [
    { id: "3", name: "Carol Davis", position: "Product Manager", match: 72 },
  ]},
  { id: "interviewing", title: "Interviewing", items: [
    { id: "4", name: "David Wilson", position: "DevOps Engineer", match: 91 },
  ]},
  { id: "offered", title: "Offered", items: [
    { id: "5", name: "Eve Martinez", position: "Senior Developer", match: 85 },
  ]},
];

export function PipelineKanban() {
  return (
    <div className="grid grid-cols-4 gap-4 overflow-x-auto">
      {columns.map((col) => (
        <div key={col.id} className="min-w-[250px]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium">{col.title}</h3>
            <Badge variant="secondary" size="sm">{col.items.length}</Badge>
          </div>
          <div className="space-y-3">
            {col.items.map((item) => (
              <motion.div key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">{getInitials(item.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{item.position}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${item.match}%` }} />
                      </div>
                      <span className="text-xs font-medium">{item.match}%</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
