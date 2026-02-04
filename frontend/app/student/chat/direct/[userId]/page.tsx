"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { BookOpen, Send, Plus } from 'lucide-react'
import Link from "next/link"

export default function DirectChat() {
  const [messages, setMessages] = useState<{ id: number; user: string; text: string; time: string }[]>([
    { id: 1, user: "Jane Smith", text: "Hey! Did you get the files I sent?", time: "2:15 PM" },
    { id: 2, user: "You", text: "Yes, just received them. Thanks!", time: "2:16 PM" },
  ])
  const [newMessage, setNewMessage] = useState("")

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">TeamMind</span>
          </div>
          <Button>Logout</Button>
        </div>
      </nav>

      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-8 flex flex-col">
        <Link href="/student/dashboard">
          <Button variant="ghost">Back</Button>
        </Link>

        <h1 className="text-2xl font-bold text-foreground mt-4 mb-8">Direct Message - Jane Smith</h1>

        <Card className="flex-1 p-6 mb-6 flex flex-col">
          <div className="flex-1 space-y-4 mb-6 overflow-y-auto">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.user === "You" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-xs px-4 py-2 rounded-lg ${msg.user === "You" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                  {msg.user !== "You" && <p className="text-xs font-semibold mb-1">{msg.user}</p>}
                  <p className="text-sm">{msg.text}</p>
                  <p className="text-xs opacity-70 mt-1">{msg.time}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" size="icon">
              <Plus className="w-5 h-5" />
            </Button>
            <Input
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1"
            />
            <Button size="icon">
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
