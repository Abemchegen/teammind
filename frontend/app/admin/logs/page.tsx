"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, Clock } from "lucide-react"

export default function AdminLogs() {
  const logs = [
    { id: 1, event: "User registered", user: "john@university.edu", time: "2 minutes ago" },
    { id: 2, event: "Assignment submitted", user: "jane@university.edu", time: "15 minutes ago" },
    { id: 3, event: "Group created", user: "mike@university.edu", time: "1 hour ago" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">TeamMind Admin</span>
          </div>
          <Button>Logout</Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">System Logs</h1>

        <div className="space-y-3">
          {logs.map((log) => (
            <Card key={log.id} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">{log.event}</p>
                  <p className="text-sm text-muted-foreground">{log.user}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  {log.time}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
