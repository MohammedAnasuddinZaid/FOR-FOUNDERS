"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { User, Bell, Building, Palette, Key, Shield } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account and workspace settings</p>
      </motion.div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile"><User className="mr-2 h-4 w-4" />Profile</TabsTrigger>
          <TabsTrigger value="company"><Building className="mr-2 h-4 w-4" />Company</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="mr-2 h-4 w-4" />Notifications</TabsTrigger>
          <TabsTrigger value="appearance"><Palette className="mr-2 h-4 w-4" />Appearance</TabsTrigger>
          <TabsTrigger value="security"><Shield className="mr-2 h-4 w-4" />Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Profile</CardTitle><CardDescription>Update your personal information</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>First Name</Label><Input defaultValue="John" /></div>
                <div className="space-y-2"><Label>Last Name</Label><Input defaultValue="Smith" /></div>
              </div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" defaultValue="john@company.com" /></div>
              <div className="space-y-2"><Label>Phone</Label><Input defaultValue="+1 555-0000" /></div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="company" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Company</CardTitle><CardDescription>Manage your organization details</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Company Name</Label><Input defaultValue="Acme Inc." /></div>
              <div className="space-y-2"><Label>Industry</Label><Input defaultValue="Technology" /></div>
              <div className="space-y-2"><Label>Size</Label><Input defaultValue="250-500" /></div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Notifications</CardTitle><CardDescription>Configure your notification preferences</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              {["New applications", "Interview reminders", "Offer updates", "Performance review reminders", "Leave requests"].map((item) => (
                <div key={item} className="flex items-center justify-between">
                  <Label className="cursor-pointer">{item}</Label>
                  <Switch defaultChecked />
                </div>
              ))}
              <Separator />
              <Button>Save Preferences</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Customize your interface</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between"><Label>Dark mode</Label><Switch /></div>
              <div className="flex items-center justify-between"><Label>Compact sidebar</Label><Switch defaultChecked /></div>
              <div className="flex items-center justify-between"><Label>Reduced motion</Label><Switch /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Security</CardTitle><CardDescription>Manage your security settings</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Current Password</Label><Input type="password" /></div>
              <div className="space-y-2"><Label>New Password</Label><Input type="password" /></div>
              <div className="space-y-2"><Label>Confirm Password</Label><Input type="password" /></div>
              <Button>Update Password</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
