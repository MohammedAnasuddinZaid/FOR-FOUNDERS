"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RecruitmentChart } from "@/components/dashboard/charts/recruitment-chart";
import { BarChart3, TrendingUp, Users, DollarSign } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Comprehensive HR metrics and insights</p>
      </motion.div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
          <TabsTrigger value="workforce">Workforce</TabsTrigger>
          <TabsTrigger value="cost">Cost Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-6">
          <RecruitmentChart />
          <div className="grid gap-4 md:grid-cols-3">
            <Card><CardHeader><CardTitle className="text-sm font-medium">Headcount Trend</CardTitle></CardHeader><CardContent><div className="h-[200px] flex items-center justify-center text-muted-foreground">Chart placeholder</div></CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm font-medium">Department Distribution</CardTitle></CardHeader><CardContent><div className="h-[200px] flex items-center justify-center text-muted-foreground">Chart placeholder</div></CardContent></Card>
            <Card><CardHeader><CardTitle className="text-sm font-medium">Attrition Rate</CardTitle></CardHeader><CardContent><div className="h-[200px] flex items-center justify-center text-muted-foreground">Chart placeholder</div></CardContent></Card>
          </div>
        </TabsContent>

        <TabsContent value="recruitment" className="mt-4">
          <Card><CardContent className="p-6 text-center text-muted-foreground">Recruitment analytics content</CardContent></Card>
        </TabsContent>

        <TabsContent value="workforce" className="mt-4">
          <Card><CardContent className="p-6 text-center text-muted-foreground">Workforce analytics content</CardContent></Card>
        </TabsContent>

        <TabsContent value="cost" className="mt-4">
          <Card><CardContent className="p-6 text-center text-muted-foreground">Cost analytics content</CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
