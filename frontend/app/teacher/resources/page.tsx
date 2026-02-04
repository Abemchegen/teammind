"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  BookOpen,
  FileText,
  Link,
  Upload,
  Trash2,
  Download,
  ExternalLink,
  Plus,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

export default function TeacherResources() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  // Form states
  const [fileTitle, setFileTitle] = useState("");
  const [fileDescription, setFileDescription] = useState("");
  const [filePublic, setFilePublic] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkDescription, setLinkDescription] = useState("");
  const [linkPublic, setLinkPublic] = useState(true);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/resources`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 401) {
        // Token is invalid, user needs to login
        setLoading(false);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setResources(data);
      }
    } catch (error) {
      console.error("Failed to fetch resources:", error);
      toast({
        title: "Error",
        description: "Failed to load resources",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile || !fileTitle.trim()) {
      toast({
        title: "Error",
        description: "Please select a file and enter a title",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("title", fileTitle);
      formData.append("description", fileDescription);
      formData.append("is_public", filePublic.toString());

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/resources/files`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      if (response.ok) {
        toast({
          title: "Success",
          description: "File uploaded successfully",
        });
        setFileDialogOpen(false);
        resetFileForm();
        fetchResources();
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("Failed to upload file:", error);
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleLinkSubmit = async () => {
    if (!linkTitle.trim() || !linkUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter a title and URL",
        variant: "destructive",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/resources/links`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: linkTitle,
            url: linkUrl,
            description: linkDescription,
            is_public: linkPublic,
          }),
        }
      );

      if (response.ok) {
        toast({
          title: "Success",
          description: "Link added successfully",
        });
        setLinkDialogOpen(false);
        resetLinkForm();
        fetchResources();
      } else {
        throw new Error("Failed to add link");
      }
    } catch (error) {
      console.error("Failed to add link:", error);
      toast({
        title: "Error",
        description: "Failed to add link",
        variant: "destructive",
      });
    }
  };

  const handleDeleteResource = async (resourceId: string) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/resources/${resourceId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        toast({
          title: "Success",
          description: "Resource deleted successfully",
        });
        fetchResources();
      } else {
        throw new Error("Delete failed");
      }
    } catch (error) {
      console.error("Failed to delete resource:", error);
      toast({
        title: "Error",
        description: "Failed to delete resource",
        variant: "destructive",
      });
    }
  };

  const resetFileForm = () => {
    setFileTitle("");
    setFileDescription("");
    setFilePublic(true);
    setSelectedFile(null);
  };

  const resetLinkForm = () => {
    setLinkTitle("");
    setLinkUrl("");
    setLinkDescription("");
    setLinkPublic(true);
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
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Resource Management
          </h1>
          <div className="flex gap-4">
            <Dialog open={fileDialogOpen} onOpenChange={setFileDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Upload File
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload File Resource</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="file">File</Label>
                    <Input
                      id="file"
                      type="file"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] || null)
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="fileTitle">Title *</Label>
                    <Input
                      id="fileTitle"
                      value={fileTitle}
                      onChange={(e) => setFileTitle(e.target.value)}
                      placeholder="Enter resource title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fileDescription">Description</Label>
                    <Textarea
                      id="fileDescription"
                      value={fileDescription}
                      onChange={(e) => setFileDescription(e.target.value)}
                      placeholder="Enter resource description"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="filePublic"
                      checked={filePublic}
                      onChange={(e) => setFilePublic(e.target.checked)}
                    />
                    <Label htmlFor="filePublic">
                      Make public (visible to all students)
                    </Label>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleFileUpload} disabled={uploading}>
                      {uploading ? "Uploading..." : "Upload"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setFileDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <Link className="w-4 h-4" />
                  Add Link
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Link Resource</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="linkTitle">Title *</Label>
                    <Input
                      id="linkTitle"
                      value={linkTitle}
                      onChange={(e) => setLinkTitle(e.target.value)}
                      placeholder="Enter link title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="linkUrl">URL *</Label>
                    <Input
                      id="linkUrl"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="linkDescription">Description</Label>
                    <Textarea
                      id="linkDescription"
                      value={linkDescription}
                      onChange={(e) => setLinkDescription(e.target.value)}
                      placeholder="Enter link description"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="linkPublic"
                      checked={linkPublic}
                      onChange={(e) => setLinkPublic(e.target.checked)}
                    />
                    <Label htmlFor="linkPublic">
                      Make public (visible to all students)
                    </Label>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleLinkSubmit}>Add Link</Button>
                    <Button
                      variant="outline"
                      onClick={() => setLinkDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid gap-4">
          {resources.length === 0 ? (
            <Card className="p-8 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No resources yet
              </h3>
              <p className="text-muted-foreground mb-4">
                Start by uploading files or adding links for your students.
              </p>
              <div className="flex gap-4 justify-center">
                <Button
                  onClick={() => setFileDialogOpen(true)}
                  className="flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Upload File
                </Button>
                <Button
                  onClick={() => setLinkDialogOpen(true)}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Link className="w-4 h-4" />
                  Add Link
                </Button>
              </div>
            </Card>
          ) : (
            resources.map((resource) => (
              <Card key={resource.id} className="p-6">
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
                          {resource.resource_type === "file" ? "File" : "Link"}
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
                        {!resource.is_public && (
                          <span className="text-xs font-medium text-orange-600 bg-orange-100 px-2 py-1 rounded">
                            Private
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {resource.resource_type === "file" ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          window.open(
                            `${process.env.NEXT_PUBLIC_RESOURCE_API_URL}/resources/${resource.id}`,
                            "_blank"
                          )
                        }
                      >
                        <Download className="w-5 h-5" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.open(resource.url, "_blank")}
                      >
                        <ExternalLink className="w-5 h-5" />
                      </Button>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Resource</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{resource.title}"?
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteResource(resource.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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
