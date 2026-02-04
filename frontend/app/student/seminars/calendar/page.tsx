"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from "next/link"

export default function SeminarCalendar() {
  const days = Array.from({ length: 42 }, (_, i) => i + 1)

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
        <Link href="/student/seminars/list">
          <Button variant="ghost">Back to Seminars</Button>
        </Link>

        <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">Seminar Calendar</h1>

        <Card className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-semibold text-foreground">December 2025</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="icon">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-4">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center font-semibold text-foreground py-2">
                {day}
              </div>
            ))}

            {days.map((day) => (
              <div
                key={day}
                className={`p-4 border border-border rounded-lg text-center cursor-pointer hover:bg-muted transition ${
                  day === 14 || day === 16 ? "bg-primary/10" : ""
                }`}
              >
                <p className="font-medium text-foreground">{day}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
