"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Link as LinkIcon, FileText } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function AssignmentSubmit() {
  const params = useParams();
  const router = useRouter();
  const assignmentId = params.assignmentId as string;

  const [submissionType, setSubmissionType] = useState<"link" | "file">("link");
  const [linkUrl, setLinkUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [comments, setComments] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      setFile(droppedFile);
    }
  };

  const handleSubmit = async () => {
    if (submissionType === "link" && !linkUrl.trim()) {
      alert("Please enter a valid link");
      return;
    }

    if (submissionType === "file" && !file) {
      alert("Please select a file to upload");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("submission_type", submissionType);

      if (submissionType === "link") {
        formData.append("submission_content", linkUrl.trim());
      } else if (submissionType === "file" && file) {
        formData.append("file", file);
      }

      const response = await fetch(
        `http://localhost:8006/assignments/${assignmentId}/submissions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (response.ok) {
        alert("Assignment submitted successfully!");
        router.push(`/student/assignments/${assignmentId}/submission-status`);
      } else {
        const error = await response.json();
        alert(
          `Failed to submit assignment: ${error.detail || "Unknown error"}`
        );
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("Network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link href={`/student/assignments/${assignmentId}`}>
        <Button variant="ghost">Back</Button>
      </Link>

      <h1 className="text-3xl font-bold text-foreground mt-4 mb-8">
        Submit Assignment
      </h1>

      <Card className="p-8">
        <Tabs
          value={submissionType}
          onValueChange={(value) => setSubmissionType(value as "link" | "file")}
        >
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="link" className="flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              Submit Link
            </TabsTrigger>
            <TabsTrigger value="file" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Upload File
            </TabsTrigger>
          </TabsList>

          <TabsContent value="link" className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Submission Link
              </label>
              <Input
                type="url"
                placeholder="https://example.com/your-submission"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the URL where your assignment can be accessed
              </p>
            </div>
          </TabsContent>

          <TabsContent value="file" className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Upload File
              </label>
              <label
                htmlFor="file-upload"
                className="cursor-pointer block"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-foreground font-medium mb-2">
                    {file
                      ? file.name
                      : "Drop your file here or click to upload"}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Supported: PDF, DOC, DOCX, XLS, XLSX, SQL, ZIP (Max 10MB)
                  </p>
                  <Button
                    variant="outline"
                    type="button"
                    className="pointer-events-none"
                  >
                    Browse Files
                  </Button>
                </div>
              </label>
              <input
                type="file"
                className="hidden"
                id="file-upload"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.sql,.zip"
                onChange={handleFileChange}
              />
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6">
          <label className="block text-sm font-medium text-foreground mb-2">
            Comments (Optional)
          </label>
          <textarea
            placeholder="Add any notes or comments about your submission..."
            className="w-full px-4 py-3 border border-border rounded-lg text-foreground bg-background"
            rows={4}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </div>

        <div className="flex gap-3 mt-6">
          <Button className="flex-1" onClick={handleSubmit} disabled={loading}>
            {loading ? "Submitting..." : "Submit Assignment"}
          </Button>
          <Link
            href={`/student/assignments/${assignmentId}`}
            className="flex-1"
          >
            <Button variant="outline" className="w-full bg-transparent">
              Cancel
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
