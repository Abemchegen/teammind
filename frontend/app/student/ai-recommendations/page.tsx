"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, Lightbulb, TrendingUp } from 'lucide-react'
import Link from "next/link"

export default function AIRecommendations() {
  const recommendations = [
    {
      id: 1,
      title: "Master Database Fundamentals",
      reason: "You have a project due in 3 days",
      resources: 5,
      progress: 40,
    },
    {
      id: 2,
      title: "Advanced React Patterns",
      reason: "Recommended based on your performance",
      resources: 8,
      progress: 0,
    },
    {
      id: 3,
      title: "API Design Best Practices",
      reason: "Complements your current work",
      resources: 6,
      progress: 65,
    },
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
        <h1 className="text-3xl font-bold text-foreground mb-2">AI Learning Recommendations</h1>
        <p className="text-muted-foreground mb-8">Personalized learning paths based on your performance and goals</p>

        <div className="grid gap-6">
          {recommendations.map((rec) => (
            <Card key={rec.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <Lightbulb className="w-6 h-6 text-amber-500 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{rec.title}</h3>
                    <p className="text-sm text-muted-foreground">{rec.reason}</p>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-foreground">{rec.resources} resources available</p>
                  <p className="text-sm text-muted-foreground">{rec.progress}% complete</p>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${rec.progress}%` }}
                  />
                </div>
              </div>

              <Button variant="outline">Start Learning</Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
