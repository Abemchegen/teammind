"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { handleAuthError, getAuthHeaders } from "@/lib/utils";
import {
  BookOpen,
  FileText,
  Download,
  Search,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

interface Resource {
  id: string;
  task_id?: string;
  uploaded_by: string;
  filename?: string;
  original_filename?: string;
  file_size?: string;
  content_type?: string;
  url?: string;
  resource_type: string;
  title: string;
  description?: string;
  is_public: boolean;
  uploaded_at: string;
}

export default function ResourceLibrary() {
  const router = useRouter();
  const [resources, setResources] = useState<Resource[]>([]);
  const [filteredResources, setFilteredResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchResources();
  }, [router]);

  useEffect(() => {
    const filtered = resources.filter(
      (resource) =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (resource.description &&
          resource.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredResources(filtered);
  }, [resources, searchTerm]);

  const fetchResources = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token || token === "null" || token === "undefined") {
        setLoading(false);
        return;
      }

      const response = await fetch("http://localhost:8004/resources", {
        headers: getAuthHeaders(),
      });

      if (handleAuthError({ status: response.status }, router)) {
        setLoading(false);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        // Filter to only show public resources for students
        const publicResources = data.filter((r: Resource) => r.is_public);
        setResources(publicResources);
      }
    } catch (error) {
      if (!handleAuthError(error, router)) {
        console.error("Failed to fetch resources:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes?: string) => {
    if (!bytes) return "";
    const size = parseInt(bytes);
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading resources...</p>
        </div>
      </div>
    );
  }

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
        <h1 className="text-3xl font-bold text-foreground mb-8">
          Resource Library
        </h1>

        <div className="flex gap-4 items-center mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search resources..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4">
          {filteredResources.length === 0 ? (
            <Card className="p-8 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {searchTerm ? "No resources found" : "No resources available"}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm
                  ? "Try adjusting your search terms."
                  : "Resources will appear here when teachers add them."}
              </p>
            </Card>
          ) : (
            filteredResources.map((resource) => (
              <Card
                key={resource.id}
                className="p-6 hover:bg-muted cursor-pointer transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {resource.resource_type === "file" ? (
                      <FileText className="w-8 h-8 text-primary" />
                    ) : (
                      <Link className="w-8 h-8 text-primary" />
                    )}
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {resource.title}
                      </h3>
                      {resource.description && (
                        <p className="text-sm text-muted-foreground">
                          {resource.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2">
                        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                          {resource.resource_type === "file"
                            ? "Document"
                            : "Link"}
                        </span>
                        {resource.resource_type === "file" &&
                          resource.file_size && (
                            <span className="text-xs text-muted-foreground">
                              {formatFileSize(resource.file_size)}
                            </span>
                          )}
                        <span className="text-xs text-muted-foreground">
                          {new Date(resource.uploaded_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {resource.resource_type === "file" ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(
                            `http://localhost:8004/resources/${resource.id}`,
                            "_blank"
                          );
                        }}
                      >
                        <Download className="w-5 h-5" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(resource.url, "_blank");
                        }}
                      >
                        <ExternalLink className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
