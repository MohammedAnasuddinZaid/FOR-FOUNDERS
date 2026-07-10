"use client";

import { motion } from "framer-motion";
import { cn, formatNumber, formatPercentage } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  description?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
  delay?: number;
}

export function StatsCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  description,
  trend,
  className,
  delay = 0,
}: StatsCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor = trend === "up" ? "text-success" : trend === "down" ? "text-destructive" : "text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className={cn("overflow-hidden", className)}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="rounded-lg bg-primary/10 p-2">
              <Icon className="h-4 w-4 text-primary" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold">{typeof value === "number" ? formatNumber(value) : value}</p>
            {(change !== undefined || description) && (
              <div className="mt-1 flex items-center gap-2">
                {change !== undefined && (
                  <span className={cn("inline-flex items-center gap-0.5 text-xs font-medium", trendColor)}>
                    <TrendIcon className="h-3 w-3" />
                    {formatPercentage(change)}
                  </span>
                )}
                {changeLabel && <span className="text-xs text-muted-foreground">{changeLabel}</span>}
                {description && <span className="text-xs text-muted-foreground">{description}</span>}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
