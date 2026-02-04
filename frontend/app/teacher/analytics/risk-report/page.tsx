"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, AlertCircle } from "lucide-react"

export default function RiskReport() {
  const atRiskStudents = [
    { id: 1, name: "Mike Johnson", risk: "High", reason: "Low submission rate" },
    { id: 2, name: "Sarah Williams", risk: "Medium", reason: "Declining grades" },
    { id: 3, name: "Tom Brown", risk: "Medium", reason: "Low attendance" },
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
        <h1 className="text-3xl font-bold text-foreground mb-8 flex items-center gap-2">
          <AlertCircle className="w-8 h-8 text-red-500" />
          At-Risk Students Report
        </h1>

        <div className="space-y-4">
          {atRiskStudents.map((student) => (
            <Card key={student.id} className="p-6 border-destructive/30 bg-destructive/5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">{student.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">{student.reason}</p>
                </div>
                <div
                  className={`px-3 py-1 rounded font-medium ${student.risk === "High" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}
                >
                  {student.risk} Risk
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
