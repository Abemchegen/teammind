"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MessageCircle, Trash2, MessageSquareReply } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { cn } from "@/lib/utils"

interface Comment {
  id: string
  author: {
    name: string
    avatar?: string
    initials: string
  }
  content: string
  timestamp: Date
  replies?: Comment[]
  isPinned?: boolean
}

interface CommentThreadProps {
  comments: Comment[]
  onAddComment?: (content: string, parentId?: string) => void
  onDeleteComment?: (commentId: string) => void
  readOnly?: boolean
}

export function CommentThread({ comments, onAddComment, onDeleteComment, readOnly = false }: CommentThreadProps) {
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState("")

  const handleReply = (commentId: string) => {
    onAddComment?.(replyContent, commentId)
    setReplyContent("")
    setReplyingTo(null)
  }

  const CommentItem = ({ comment, level = 0 }: { comment: Comment; level?: number }) => (
    <div className={cn("space-y-3", level > 0 && "ml-8 mt-3 pt-3 border-l-2 border-muted pl-4")}>
      <div className="flex gap-3">
        <Avatar className="w-8 h-8">
          <AvatarImage src={comment.author.avatar || "/placeholder.svg"} />
          <AvatarFallback>{comment.author.initials}</AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-sm">{comment.author.name}</span>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(comment.timestamp, { addSuffix: true })}
            </span>
            {comment.isPinned && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Pinned</span>}
          </div>

          <p className="text-sm text-foreground mt-1 break-words">{comment.content}</p>

          {!readOnly && (
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setReplyingTo(comment.id)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <MessageSquareReply className="w-3 h-3" />
                Reply
              </button>
              <button
                onClick={() => onDeleteComment?.(comment.id)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors ml-auto"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reply Input */}
      {replyingTo === comment.id && (
        <div className="flex gap-2 ml-8 mt-2">
          <input
            type="text"
            placeholder="Write a reply..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-md text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && replyContent.trim()) {
                handleReply(comment.id)
              }
            }}
          />
          <Button size="sm" onClick={() => handleReply(comment.id)} disabled={!replyContent.trim()}>
            Send
          </Button>
        </div>
      )}

      {/* Nested Replies */}
      {comment.replies?.map((reply) => (
        <CommentItem key={reply.id} comment={reply} level={level + 1} />
      ))}
    </div>
  )

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <MessageCircle className="w-4 h-4" />
        Comments ({comments.length})
      </div>

      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}

        {comments.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No comments yet. Start a discussion!</p>
        )}
      </div>

      {!readOnly && (
        <div className="pt-4 border-t space-y-2">
          <textarea
            placeholder="Add a comment..."
            className="w-full px-3 py-2 border rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            rows={3}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) {
                const content = e.currentTarget.value.trim()
                if (content) {
                  onAddComment?.(content)
                  e.currentTarget.value = ""
                }
              }
            }}
          />
          <p className="text-xs text-muted-foreground">Press Ctrl+Enter to add a comment</p>
        </div>
      )}
    </Card>
  )
}
