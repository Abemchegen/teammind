"use client"

import { useRouter } from "next/navigation"
import { BookOpen, Bell, Settings, LogOut } from "lucide-react"

interface NavbarProps {
  role?: "student" | "teacher"
}

export function Navbar({ role = "student" }: NavbarProps) {
  const router = useRouter()

  const studentLinks = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Groups", href: "/groups" },
    { label: "Assignments", href: "/assignments" },
    { label: "Resources", href: "/resources" },
  ]

  const teacherLinks = [
    { label: "Dashboard", href: "/teacher/dashboard" },
    { label: "Classes", href: "/teacher/classes" },
    { label: "Assignments", href: "/teacher/assignments" },
    { label: "Analytics", href: "/teacher/analytics" },
  ]

  const links = role === "teacher" ? teacherLinks : studentLinks

  return (
    <nav className="border-b border-border bg-card sticky top-0 z-10">
      <div className="px-6 py-4 max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">TeamMind</span>
        </div>

        <div className="hidden md:flex items-center gap-6 text-sm">
          {links.map((link) => (
            <button
              key={link.href}
              className="text-foreground hover:text-primary transition"
              onClick={() => router.push(link.href)}
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 hover:bg-muted rounded-lg transition">
            <Bell className="w-5 h-5 text-foreground" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
          </button>
          <button className="p-2 hover:bg-muted rounded-lg transition">
            <Settings className="w-5 h-5 text-foreground" />
          </button>
          <button className="p-2 hover:bg-muted rounded-lg transition" onClick={() => router.push("/")}>
            <LogOut className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>
    </nav>
  )
}
