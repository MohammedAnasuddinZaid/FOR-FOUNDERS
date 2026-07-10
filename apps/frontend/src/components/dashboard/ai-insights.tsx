"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Lightbulb, TrendingUp, AlertTriangle, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const insights = [
  { type: "opportunity", icon: TrendingUp, title: "Time-to-hire reduced", description: "AI analysis shows 23% reduction in time-to-hire this month due to automated screening.", severity: "positive" as const },
  { type: "suggestion", icon: Lightbulb, title: "Skill gap detected", description: "3 candidates lack required Python skills. Consider updating job requirements.", severity: "info" as const },
  { type: "alert", icon: AlertTriangle, title: "Offer acceptance declining", description: "Offer acceptance rate dropped 12% this quarter. Review compensation packages.", severity: "warning" as const },
  { type: "insight", icon: Sparkles, title: "Top performer identified", description: "Sarah Chen has 95% skill match for Senior Developer position.", severity: "success" as const },
];

const severityColors = {
  positive: "success",
  info: "info",
  warning: "warning",
  success: "success",
} as const;

export function AIInsights() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-base">AI Insights</CardTitle>
        </div>
        <Badge variant="premium" size="sm">Live</Badge>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[320px]">
          <div className="space-y-0">
            {insights.map((insight) => {
              const Icon = insight.icon;
              return (
                <div key={insight.title} className="px-6 py-4 hover:bg-muted/50 transition-colors border-l-2 border-transparent hover:border-primary">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2 mt-0.5">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium">{insight.title}</p>
                        <Badge variant={severityColors[insight.severity]} size="sm">{insight.severity}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{insight.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
        <div className="border-t p-4">
          <Button variant="ghost" size="sm" className="w-full justify-between text-primary">
            View all insights
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
