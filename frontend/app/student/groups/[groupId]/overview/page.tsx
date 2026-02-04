"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Users, MessageSquare, FileText, CheckSquare } from 'lucide-react'
import Link from "next/link"

export default function GroupOverview() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">TeamMind</span>
          </div>
          <Button>Logout</Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Link href="/student/groups/list">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-2">Web Dev Team</h1>
        <p className="text-muted-foreground mb-8">Building a social media platform together</p>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2">
            <Tabs defaultValue="overview">
              <TabsList className="mb-6">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
                <TabsTrigger value="resources">Resources</TabsTrigger>
                <TabsTrigger value="chat">Chat</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">About This Group</h3>
                  <p className="text-muted-foreground mb-6">
                    This group is focused on developing a collaborative social media platform using React and Node.js. We meet twice a week to discuss progress and tackle challenges together.
                  </p>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm font-medium text-foreground mb-2">Group Code:</p>
                    <p className="font-mono text-lg text-primary">WEB-DEV-2025</p>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="tasks">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Upcoming Tasks</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 border border-border rounded-lg">
                      <CheckSquare className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">API Integration</p>
                        <p className="text-sm text-muted-foreground">Due Dec 12</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 border border-border rounded-lg">
                      <CheckSquare className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Frontend Testing</p>
                        <p className="text-sm text-muted-foreground">Due Dec 15</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="resources">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Shared Resources</h3>
                  <div className="space-y-3">
                    <Link href="/student/groups/1/resources">
                      <div className="flex items-center gap-3 p-3 border border-border rounded-lg hover:bg-muted cursor-pointer">
                        <FileText className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium text-foreground">System Design Document</p>
                          <p className="text-xs text-muted-foreground">PDF • 2.4 MB</p>
                        </div>
                      </div>
                    </Link>
                    <Link href="/student/groups/1/resources">
                      <div className="flex items-center gap-3 p-3 border border-border rounded-lg hover:bg-muted cursor-pointer">
                        <FileText className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium text-foreground">Database Schema</p>
                          <p className="text-xs text-muted-foreground">SQL • 156 KB</p>
                        </div>
                      </div>
                    </Link>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="chat">
                <Card className="p-6">
                  <Link href={`/student/chat/group/1`}>
                    <Button variant="outline">Open Group Chat</Button>
                  </Link>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <Link href={`/student/groups/1/members`}>
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2 cursor-pointer hover:text-primary">
                  <Users className="w-4 h-4" />
                  Members ({4})
                </h3>
              </Link>
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20" />
                    <span className="text-sm text-foreground">Member {i}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <Link href={`/student/groups/1/settings`}>
                <Button variant="outline" className="w-full bg-transparent">Group Settings</Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
