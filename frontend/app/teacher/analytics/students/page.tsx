"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, TrendingUp, TrendingDown } from "lucide-react"

export default function StudentAnalytics() {
  const students = [
    { id: 1, name: "John Doe", avgGrade: 85, trend: "up", submissions: 8, attendance: 92 },
    { id: 2, name: "Jane Smith", avgGrade: 92, trend: "up", submissions: 9, attendance: 100 },
    { id: 3, name: "Mike Johnson", avgGrade: 65, trend: "down", submissions: 5, attendance: 78 },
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

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Student Analytics</h1>

        <div className="space-y-4">
          {students.map((student) => (
            <Card key={student.id} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{student.name}</h3>
                  <div className="flex gap-6 mt-2 text-sm text-muted-foreground">
                    <span>Avg Grade: {student.avgGrade}%</span>
                    <span>Submissions: {student.submissions}</span>
                    <span>Attendance: {student.attendance}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {student.trend === "up" ? (
                    <TrendingUp className="w-6 h-6 text-emerald-500" />
                  ) : (
                    <TrendingDown className="w-6 h-6 text-red-500" />
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
