"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Plus, BookOpen, Users, Clock, Award } from "lucide-react";

const courses = [
  { id: "1", title: "Leadership Fundamentals", category: "Management", enrolled: 45, completed: 28, rating: 4.5, duration: "6h" },
  { id: "2", title: "Diversity & Inclusion", category: "Compliance", enrolled: 120, completed: 89, rating: 4.2, duration: "3h" },
  { id: "3", title: "Technical Interviewing", category: "Recruitment", enrolled: 32, completed: 20, rating: 4.8, duration: "4h" },
  { id: "4", title: "Data Privacy Essentials", category: "Compliance", enrolled: 200, completed: 156, rating: 4.0, duration: "2h" },
];

export default function LearningPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Learning & Development</h1>
          <p className="text-muted-foreground">Manage courses and training programs</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Create Course</Button>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="p-6"><div className="flex items-center gap-3"><BookOpen className="h-5 w-5 text-primary" /><div><p className="text-sm text-muted-foreground">Total Courses</p><p className="text-2xl font-bold">24</p></div></div></CardContent></Card>
        <Card><CardContent className="p-6"><div className="flex items-center gap-3"><Users className="h-5 w-5 text-primary" /><div><p className="text-sm text-muted-foreground">Enrolled</p><p className="text-2xl font-bold">397</p></div></div></CardContent></Card>
        <Card><CardContent className="p-6"><div className="flex items-center gap-3"><Award className="h-5 w-5 text-primary" /><div><p className="text-sm text-muted-foreground">Completion Rate</p><p className="text-2xl font-bold">76%</p></div></div></CardContent></Card>
        <Card><CardContent className="p-6"><div className="flex items-center gap-3"><Clock className="h-5 w-5 text-primary" /><div><p className="text-sm text-muted-foreground">Avg. Duration</p><p className="text-2xl font-bold">4.2h</p></div></div></CardContent></Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {courses.map((course) => (
          <Card key={course.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">{course.title}</CardTitle>
                  <Badge variant="secondary" size="sm" className="mt-1">{course.category}</Badge>
                </div>
                <Badge variant="outline">{course.duration}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{course.completed}/{course.enrolled} completed</span>
                  <span className="font-medium">{Math.round((course.completed / course.enrolled) * 100)}%</span>
                </div>
                <Progress value={(course.completed / course.enrolled) * 100} />
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Award className="h-3 w-3" />
                  {course.rating} rating
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
