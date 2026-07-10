"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Clock, Briefcase, Sparkles } from "lucide-react";
import Link from "next/link";

const openPositions = [
  { id: "1", title: "Senior Frontend Developer", department: "Engineering", location: "Remote", type: "Full-time", posted: "2 days ago" },
  { id: "2", title: "UX Designer", department: "Design", location: "New York", type: "Full-time", posted: "5 days ago" },
  { id: "3", title: "Product Manager", department: "Product", location: "San Francisco", type: "Full-time", posted: "1 week ago" },
  { id: "4", title: "DevOps Engineer", department: "Engineering", location: "Remote", type: "Contract", posted: "1 week ago" },
];

export default function CareersPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Sparkles className="h-6 w-6 text-primary" />
            <span>NexusHR</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/"><Button variant="ghost" size="sm">Home</Button></Link>
            <Link href="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
          </nav>
        </div>
      </header>

      <section className="py-20">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Join Our Team</h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">Help us build the future of HR technology</p>
          </motion.div>

          <div className="relative max-w-md mx-auto mb-12">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search positions..." className="pl-10 h-12" />
          </div>

          <div className="grid gap-4 max-w-3xl mx-auto">
            {openPositions.map((job) => (
              <motion.div key={job.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg mb-1">{job.title}</CardTitle>
                        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-3">
                          <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{job.department}</span>
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{job.posted}</span>
                        </div>
                        <Badge variant="secondary" size="sm">{job.type}</Badge>
                      </div>
                      <Button size="sm">Apply Now</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
