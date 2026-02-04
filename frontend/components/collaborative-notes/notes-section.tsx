"use client"

import { useState } from "react"
import { CollaborativeEditor } from "./editor"
import { CommentThread } from "./comment-thread"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Save, Download, Share2 } from "lucide-react"

interface Note {
  id: string
  title: string
  content: string
  lastModified: Date
  lastModifiedBy: string
}

interface NotesSectionProps {
  assignmentTitle: string
  note?: Note
  onSaveNote?: (content: string) => void
  collaborators?: Array<{
    id: string
    name: string
    color: string
    initials: string
  }>
  onShareNote?: () => void
}

export function NotesSection({
  assignmentTitle,
  note,
  onSaveNote,
  collaborators = [],
  onShareNote,
}: NotesSectionProps) {
  const [content, setContent] = useState(note?.content || "")
  const [isSaved, setIsSaved] = useState(true)

  const handleContentChange = (newContent: string) => {
    setContent(newContent)
    setIsSaved(false)
  }

  const handleSave = () => {
    onSaveNote?.(content)
    setIsSaved(true)
  }

  const handleDownload = () => {
    const element = document.createElement("a")
    const file = new Blob([content], { type: "text/html" })
    element.href = URL.createObjectURL(file)
    element.download = `${assignmentTitle}-notes.html`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold">Collaborative Notes</h2>
          <p className="text-sm text-muted-foreground">
            {assignmentTitle} • Last modified by {note?.lastModifiedBy || "You"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button variant="outline" size="sm" onClick={onShareNote}>
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button size="sm" onClick={handleSave} disabled={isSaved}>
            <Save className="w-4 h-4 mr-2" />
            {isSaved ? "Saved" : "Save"}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="editor" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="editor">Notes Editor</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="mt-4">
          <Card className="p-4">
            <CollaborativeEditor content={content} onChange={handleContentChange} collaborators={collaborators} />
          </Card>
        </TabsContent>

        <TabsContent value="comments" className="mt-4">
          <CommentThread
            comments={[
              {
                id: "1",
                author: {
                  name: "Sarah Johnson",
                  initials: "SJ",
                },
                content: "Great start on the implementation! I added some comments in the code section.",
                timestamp: new Date(Date.now() - 3600000),
                isPinned: false,
                replies: [
                  {
                    id: "1-1",
                    author: {
                      name: "Mike Chen",
                      initials: "MC",
                    },
                    content: "Thanks! I'll review those comments soon.",
                    timestamp: new Date(Date.now() - 1800000),
                  },
                ],
              },
            ]}
            onAddComment={(content) => console.log("Add comment:", content)}
            onDeleteComment={(id) => console.log("Delete comment:", id)}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
