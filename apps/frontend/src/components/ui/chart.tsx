"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const ChartContainer = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("relative", className)} {...props} />
  )
);
ChartContainer.displayName = "ChartContainer";

interface ChartTooltipProps {
  children?: React.ReactNode;
}

function ChartTooltip({ children }: ChartTooltipProps) {
  return <>{children}</>;
}

interface ChartTooltipContentProps {
  active?: boolean;
  payload?: { name: string; value: number; color?: string }[];
  label?: string;
}

function ChartTooltipContent({ active, payload, label }: ChartTooltipContentProps) {
  if (!active || !payload) return null;

  return (
    <div className="rounded-lg border bg-background p-2 shadow-sm">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-xs">
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color ?? "hsl(var(--chart-1))" }} />
          <span className="font-medium">{entry.name}: {entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export { ChartContainer, ChartTooltip, ChartTooltipContent };
