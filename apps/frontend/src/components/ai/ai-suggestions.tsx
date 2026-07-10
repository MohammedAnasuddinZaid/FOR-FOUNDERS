"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lightbulb, TrendingUp, AlertTriangle, Sparkles, X, Check, ArrowRight } from "lucide-react";
import { useState } from "react";

interface Suggestion {
  id: string;
  type: "opportunity" | "warning" | "insight";
  title: string;
  description: string;
  action: string;
}

const suggestions: Suggestion[] = [
  { id: "1", type: "opportunity", title: "Reduce time-to-hire", description: "AI analysis shows automated screening can reduce time-to-hire by 40%", action: "Enable AI screening" },
  { id: "2", type: "warning", title: "Skill gap detected", description: "3 open positions lack candidates with required technical skills", action: "Review requirements" },
  { id: "3", type: "insight", title: "Top performer identified", description: "Sarah Chen has 95% skill match for Senior Developer role", action: "View profile" },
];

const typeConfig = {
  opportunity: { icon: TrendingUp, color: "text-success", bg: "bg-success/10" },
  warning: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10" },
  insight: { icon: Lightbulb, color: "text-info", bg: "bg-info/10" },
};

export function AISuggestions() {
  const [dismissed, setDismissed] = useState<string[]>([]);

  const active = suggestions.filter((s) => !dismissed.includes(s.id));
  if (active.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <CardTitle className="text-sm">AI Suggestions</CardTitle>
        </div>
        <Badge variant="premium" size="sm">{active.length} new</Badge>
      </CardHeader>
      <CardContent className="p-0">
        {active.map((suggestion) => {
          const config = typeConfig[suggestion.type];
          const Icon = config.icon;
          return (
            <div key={suggestion.id} className="flex items-start gap-3 px-4 py-3 border-t hover:bg-muted/50 group">
              <div className={`rounded-lg p-1.5 ${config.bg} mt-0.5`}>
                <Icon className={`h-3.5 w-3.5 ${config.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{suggestion.title}</p>
                <p className="text-xs text-muted-foreground">{suggestion.description}</p>
                <Button variant="link" size="xs" className="h-auto p-0 text-xs mt-1">
                  {suggestion.action} <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
              <Button variant="ghost" size="icon-xs" className="opacity-0 group-hover:opacity-100" onClick={() => setDismissed([...dismissed, suggestion.id])}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
