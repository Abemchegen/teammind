"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessageSquare, ThumbsUp, Reply, Clock, User } from "lucide-react";
import { useState, useEffect, use } from "react";

interface ForumThread {
  id: string;
  title: string;
  content: string;
  author_id: string;
  created_at: string;
  reply_count: number;
}

interface ForumReply {
  id: string;
  thread_id: string;
  content: string;
  author_id: string;
  created_at: string;
}

interface User {
  id: string;
  username: string;
  fullName: string;
}

export default function ForumThread({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [thread, setThread] = useState<ForumThread | null>(null);
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [author, setAuthor] = useState<User | null>(null);
  const [replyAuthors, setReplyAuthors] = useState<Record<string, User>>({});
  const [newReply, setNewReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchThread();
  }, [id]);

  const fetchThread = async () => {
    try {
      const token = localStorage.getItem("token");
      const [threadRes, repliesRes] = await Promise.all([
        fetch(`http://localhost:8003/forums/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`http://localhost:8003/forums/${id}/replies`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (threadRes.ok && repliesRes.ok) {
        const threadData = await threadRes.json();
        const repliesData = await repliesRes.json();

        setThread(threadData);
        setReplies(repliesData);

        // Fetch author info
        fetchUser(threadData.author_id).then(setAuthor);

        // Fetch reply authors
        const authorPromises = repliesData.map((reply: ForumReply) =>
          fetchUser(reply.author_id).then((user) => ({
            [reply.author_id]: user,
          }))
        );
        const authorResults = await Promise.all(authorPromises);
        const authorsMap = Object.assign({}, ...authorResults);
        setReplyAuthors(authorsMap);
      }
    } catch (err) {
      console.error("Failed to fetch thread:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async (userId: string): Promise<User> => {
    const token = localStorage.getItem("token");
    const response = await fetch(`http://localhost:8001/users/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) {
      return response.json();
    }
    return { id: userId, username: "Unknown", fullName: "Unknown User" };
  };

  const handleReply = async () => {
    if (!newReply.trim()) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8003/forums/${id}/replies`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: newReply }),
        }
      );

      if (response.ok) {
        setNewReply("");
        fetchThread(); // Refresh replies
      } else {
        alert("Failed to post reply");
      }
    } catch (err) {
      alert("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-6 py-8">Loading...</div>;
  }

  if (!thread) {
    return <div className="max-w-4xl mx-auto px-6 py-8">Thread not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Thread Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-4">
          {thread.title}
        </h1>
        <div className="flex items-center gap-4 text-muted-foreground">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span>
              Started by {author?.fullName || author?.username || "Unknown"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{new Date(thread.created_at).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            <span>{thread.reply_count} replies</span>
          </div>
        </div>
      </div>

      {/* Original Post */}
      <Card className="p-6 mb-8 border-l-4 border-l-primary">
        <div className="flex gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
            {(author?.fullName || author?.username || "U")
              .charAt(0)
              .toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-foreground">
                {author?.fullName || author?.username || "Unknown"}
              </h3>
              <span className="text-sm text-muted-foreground">
                {new Date(thread.created_at).toLocaleDateString()}
              </span>
            </div>
            <p className="text-foreground leading-relaxed mb-4">
              {thread.content}
            </p>
          </div>
        </div>
      </Card>

      {/* Replies */}
      <div className="space-y-4 mb-8">
        <h2 className="text-xl font-semibold text-foreground">
          Replies ({replies.length})
        </h2>
        {replies.map((reply) => {
          const replyAuthor = replyAuthors[reply.author_id];
          return (
            <Card key={reply.id} className="p-6">
              <div className="flex gap-4 mb-4">
                <div className="w-10 h-10 rounded-full bg-muted text-muted-foreground flex items-center justify-center font-semibold text-sm">
                  {(replyAuthor?.fullName || replyAuthor?.username || "U")
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-foreground">
                      {replyAuthor?.fullName ||
                        replyAuthor?.username ||
                        "Unknown"}
                    </h4>
                    <span className="text-sm text-muted-foreground">
                      {new Date(reply.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-foreground leading-relaxed">
                    {reply.content}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add Reply */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Add a Reply
        </h3>
        <textarea
          className="w-full p-3 border border-border rounded-lg text-foreground bg-background mb-4"
          rows={4}
          value={newReply}
          onChange={(e) => setNewReply(e.target.value)}
          placeholder="Write your reply..."
        />
        <Button onClick={handleReply} disabled={submitting}>
          {submitting ? "Posting..." : "Post Reply"}
        </Button>
      </Card>
    </div>
  );
}
