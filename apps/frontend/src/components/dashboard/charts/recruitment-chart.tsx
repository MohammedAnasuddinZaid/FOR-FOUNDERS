"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const data = [
  { month: "Jan", applications: 120, interviews: 45, hires: 12 },
  { month: "Feb", applications: 145, interviews: 52, hires: 15 },
  { month: "Mar", applications: 180, interviews: 68, hires: 20 },
  { month: "Apr", applications: 200, interviews: 75, hires: 22 },
  { month: "May", applications: 165, interviews: 60, hires: 18 },
  { month: "Jun", applications: 220, interviews: 85, hires: 28 },
  { month: "Jul", applications: 250, interviews: 95, hires: 30 },
  { month: "Aug", applications: 230, interviews: 88, hires: 25 },
];

export function RecruitmentChart() {
  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="text-base">Recruitment Pipeline</CardTitle>
        <CardDescription>Monthly applications, interviews, and hires</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="applications" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="interviews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="hires" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} dy={10} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} dx={-10} />
              <Tooltip content={<ChartTooltipContent />} />
              <Area type="monotone" dataKey="applications" stroke="hsl(var(--chart-1))" fillOpacity={1} fill="url(#applications)" strokeWidth={2} />
              <Area type="monotone" dataKey="interviews" stroke="hsl(var(--chart-2))" fillOpacity={1} fill="url(#interviews)" strokeWidth={2} />
              <Area type="monotone" dataKey="hires" stroke="hsl(var(--chart-3))" fillOpacity={1} fill="url(#hires)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
