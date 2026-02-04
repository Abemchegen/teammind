"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, Calendar, Shield } from "lucide-react"
import Link from "next/link"

export default function AdminUserDetail() {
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

      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link href="/admin/users/list">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">User Details</h1>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">User Information</h3>
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-primary/20" />
                <div>
                  <p className="font-medium text-foreground">John Doe</p>
                  <p className="text-muted-foreground">john@university.edu</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">Account Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="w-4 h-4" />
                <span>
                  Role: <span className="text-foreground font-medium">Student</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>
                  Joined: <span className="text-foreground font-medium">Nov 15, 2025</span>
                </span>
              </div>
            </div>
          </Card>

          <div className="flex gap-3">
            <Button>Edit User</Button>
            <Button variant="destructive">Suspend Account</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
