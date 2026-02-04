"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, Mail } from 'lucide-react'
import Link from "next/link"

export default function GroupMembers() {
  const members = [
    { id: 1, name: "You", email: "you@university.edu", role: "admin" },
    { id: 2, name: "Jane Smith", email: "jane@university.edu", role: "member" },
    { id: 3, name: "John Davis", email: "john@university.edu", role: "member" },
    { id: 4, name: "Sarah Wilson", email: "sarah@university.edu", role: "member" },
  ]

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

      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link href="/student/groups/1/overview">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">Group Members</h1>

        <div className="grid gap-4">
          {members.map((member) => (
            <Card key={member.id} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20" />
                  <div>
                    <p className="font-semibold text-foreground">{member.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {member.email}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-primary capitalize">{member.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
