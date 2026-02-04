"use client"

import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, Users, Zap, MessageSquare, Lock, BarChart3, Trophy } from 'lucide-react'

export default function Landing() {
  const router = useRouter()

  const features = [
    {
      icon: BookOpen,
      title: "Collaborative Learning",
      description: "Work together on assignments with real-time editing",
    },
    {
      icon: Users,
      title: "Group Management",
      description: "Create and manage study groups with ease",
    },
    {
      icon: Zap,
      title: "AI Recommendations",
      description: "Get personalized learning suggestions",
    },
    {
      icon: MessageSquare,
      title: "Real-time Chat",
      description: "Communicate with your classmates instantly",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border px-6 py-4 sticky top-0 bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">TeamMind</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push("/auth/login")}>
              Sign In
            </Button>
            <Button onClick={() => router.push("/auth/register")}>Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-20 border-b border-border">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl font-bold text-foreground mb-6 leading-tight">
              Collaborate smarter, learn faster
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              TeamMind brings your classroom to life with real-time collaboration, AI-powered insights, and seamless
              group management.
            </p>
            <div className="flex gap-4">
              <Button size="lg" onClick={() => router.push("/auth/register")}>
                Sign up for free
              </Button>
              <Button size="lg" variant="outline">
                View demo
              </Button>
            </div>
          </div>
          <div className="bg-muted rounded-xl h-80 flex items-center justify-center">
            <BookOpen className="w-24 h-24 text-muted-foreground/50" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-foreground mb-12 text-center">
            Everything you need for collaborative learning
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <Card key={feature.title} className="p-6">
                  <Icon className="w-8 h-8 text-primary mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 border-t border-border bg-muted">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-foreground mb-6">Ready to transform your learning experience?</h2>
          <Button size="lg" onClick={() => router.push("/auth/register")}>
            Start for free
          </Button>
        </div>
      </section>
    </div>
  )
}
