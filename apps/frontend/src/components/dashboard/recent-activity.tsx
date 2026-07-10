"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatRelativeTime, getInitials } from "@/lib/utils";
import type { Activity } from "@/types";

const mockActivities: Activity[] = [
  { id: "1", action: "New application", description: "John Doe applied for Senior Developer", user: { name: "John Doe", avatar: "" }, createdAt: "2024-01-15T10:30:00Z" },
  { id: "2", action: "Interview completed", description: "Sarah Smith interviewed for UX Designer", user: { name: "Sarah Smith" }, createdAt: "2024-01-15T09:00:00Z" },
  { id: "3", action: "Offer accepted", description: "Mike Johnson accepted Senior Developer offer", user: { name: "Mike Johnson" }, createdAt: "2024-01-14T16:00:00Z" },
  { id: "4", action: "Stage changed", description: "Emily Brown moved to technical interview", user: { name: "Emily Brown" }, createdAt: "2024-01-14T14:00:00Z" },
  { id: "5", action: "New hire onboarded", description: "Alex Wilson completed onboarding", user: { name: "Alex Wilson" }, createdAt: "2024-01-13T11:00:00Z" },
];

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[320px]">
          <div className="space-y-0">
            {mockActivities.map((activity, index) => (
              <div key={activity.id} className="flex items-start gap-3 px-6 py-3 hover:bg-muted/50 transition-colors">
                <Avatar className="h-8 w-8 mt-0.5">
                  <AvatarImage src={activity.user.avatar} />
                  <AvatarFallback className="text-xs">{getInitials(activity.user.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                </div>
                <time className="shrink-0 text-xs text-muted-foreground">{formatRelativeTime(activity.createdAt)}</time>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
