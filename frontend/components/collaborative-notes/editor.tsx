"use client";

import type React from "react";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Code,
  Heading2,
  LinkIcon,
  Undo2,
  Redo2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import "./editor.css";

interface CollaborativeEditorProps {
  content?: string;
  onChange?: (content: string) => void;
  readOnly?: boolean;
  collaborators?: Array<{
    id: string;
    name: string;
    color: string;
    initials: string;
  }>;
}

export function CollaborativeEditor({
  content = "<p>Start typing your notes here...</p>",
  onChange,
  readOnly = false,
  collaborators = [],
}: CollaborativeEditorProps) {
  const [isLinkActive, setIsLinkActive] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: "Start typing your collaborative notes...",
      }),
      Link.configure({
        openOnClick: false,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editable: !readOnly,
    immediatelyRender: false,
  });

  const handleLink = () => {
    if (!editor) return;
    const url = prompt("Enter the URL:");
    if (url) {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url })
        .run();
    }
  };

  if (!editor) return null;

  const ToolbarButton = ({
    icon: Icon,
    onClick,
    isActive = false,
    title,
  }: {
    icon: React.ComponentType<any>;
    onClick: () => void;
    isActive?: boolean;
    title: string;
  }) => (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        "p-2 rounded hover:bg-accent/50 transition-colors",
        isActive && "bg-accent text-accent-foreground"
      )}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  return (
    <div className="flex flex-col border rounded-lg overflow-hidden bg-card">
      {/* Collaborators Bar */}
      {collaborators.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 border-b">
          <Users className="w-4 h-4 text-muted-foreground" />
          <div className="flex -space-x-2">
            {collaborators.map((collaborator) => (
              <div
                key={collaborator.id}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white border-2 border-background"
                style={{ backgroundColor: collaborator.color }}
                title={collaborator.name}
              >
                {collaborator.initials}
              </div>
            ))}
          </div>
          <span className="text-xs text-muted-foreground ml-auto">
            {collaborators.length} collaborating
          </span>
        </div>
      )}

      {/* Toolbar */}
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-1 p-3 bg-muted/30 border-b">
          {/* Text Formatting */}
          <ToolbarButton
            icon={Bold}
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive("bold")}
            title="Bold (Ctrl+B)"
          />
          <ToolbarButton
            icon={Italic}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive("italic")}
            title="Italic (Ctrl+I)"
          />
          <ToolbarButton
            icon={Code}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            isActive={editor.isActive("codeBlock")}
            title="Code Block"
          />

          <div className="w-px h-6 bg-border mx-1" />

          {/* Headings */}
          <ToolbarButton
            icon={Heading2}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            isActive={editor.isActive("heading", { level: 2 })}
            title="Heading 2"
          />

          <div className="w-px h-6 bg-border mx-1" />

          {/* Lists */}
          <ToolbarButton
            icon={List}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive("bulletList")}
            title="Bullet List"
          />
          <ToolbarButton
            icon={ListOrdered}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive("orderedList")}
            title="Numbered List"
          />

          <div className="w-px h-6 bg-border mx-1" />

          {/* Quote */}
          <ToolbarButton
            icon={Quote}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            isActive={editor.isActive("blockquote")}
            title="Quote"
          />

          {/* Link */}
          <ToolbarButton
            icon={LinkIcon}
            onClick={handleLink}
            isActive={editor.isActive("link")}
            title="Add Link"
          />

          <div className="w-px h-6 bg-border mx-1 ml-auto" />

          {/* Undo/Redo */}
          <ToolbarButton
            icon={Undo2}
            onClick={() => editor.chain().focus().undo().run()}
            title="Undo (Ctrl+Z)"
          />
          <ToolbarButton
            icon={Redo2}
            onClick={() => editor.chain().focus().redo().run()}
            title="Redo (Ctrl+Y)"
          />
        </div>
      )}

      {/* Editor Content */}
      <div className="flex-1 overflow-auto">
        <EditorContent editor={editor} className="prose prose-sm max-w-none" />
      </div>
    </div>
  );
}
