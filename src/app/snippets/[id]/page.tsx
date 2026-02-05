"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { snippetApi } from "@/services/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Copy,
  Edit,
  Trash2,
  Heart,
  Share2,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import Editor from "@monaco-editor/react";

interface Snippet {
  id: string;
  title: string;
  description?: string;
  code: string;
  language: string;
  category?: string;
  folder?: string;
  isFavourite: boolean;
  createdAt: string;
  updatedAt: string;
  tags: Array<{ tag: { name: string } }>;
}

export default function SnippetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const snippetId = params.id as string;
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSnippet = async () => {
      try {
        setIsLoading(true);
        const data = await snippetApi.getById(snippetId);
        setSnippet(data as Snippet);
      } catch (err: any) {
        setError(err.message || "Failed to load snippet");
      } finally {
        setIsLoading(false);
      }
    };

    if (snippetId) {
      loadSnippet();
    }
  }, [snippetId]);

  const handleCopy = async () => {
    if (snippet?.code) {
      try {
        await navigator.clipboard.writeText(snippet.code);
        toast.success("Code copied to clipboard!");
      } catch {
        toast.error("Failed to copy");
      }
    }
  };

  const handleEdit = () => {
    router.push(`/?edit=${snippetId}`);
  };

  const handleDelete = async () => {
    if (!snippet) return;

    if (confirm("Are you sure you want to delete this snippet?")) {
      try {
        await snippetApi.delete(snippet.id);
        toast.success("Snippet deleted successfully");
        router.push("/");
      } catch (err: any) {
        toast.error(err.message || "Failed to delete snippet");
      }
    }
  };

  const handleToggleFavorite = async () => {
    if (!snippet) return;

    try {
      await snippetApi.toggleFavorite(snippet.id);
      setSnippet({ ...snippet, isFavourite: !snippet.isFavourite });
      toast.success(
        snippet.isFavourite ? "Removed from favorites" : "Added to favorites",
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to update favorite");
    }
  };

  const handleShare = async () => {
    if (!snippet) return;

    try {
      const shareData = await snippetApi.createShare(snippet.id, {
        isPublic: true,
        accessLevel: "read",
      });
      const shareUrl = `${window.location.origin}/snippets/share/${(shareData as any).shareToken}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied to clipboard!");
    } catch (err: any) {
      toast.error(err.message || "Failed to create share link");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              {error || "Snippet not found"}
            </p>
            <Button onClick={() => router.push("/")} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-6xl space-y-6">
        {/* Header with Actions */}
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <Button
              onClick={() => router.push("/")}
              variant="ghost"
              size="sm"
              className="mb-2"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-4xl font-bold">{snippet.title}</h1>
            {snippet.description && (
              <p className="text-lg text-muted-foreground">
                {snippet.description}
              </p>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleToggleFavorite}
              variant="outline"
              size="icon"
            >
              <Heart
                className={`w-4 h-4 ${snippet.isFavourite ? "fill-red-500 text-red-500" : ""}`}
              />
            </Button>
            <Button onClick={handleShare} variant="outline" size="icon">
              <Share2 className="w-4 h-4" />
            </Button>
            <Button onClick={handleEdit} variant="outline" size="icon">
              <Edit className="w-4 h-4" />
            </Button>
            <Button onClick={handleDelete} variant="outline" size="icon">
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button onClick={handleCopy} size="sm">
              <Copy className="w-4 h-4 mr-2" />
              Copy Code
            </Button>
          </div>
        </div>

        {/* Details Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Language</p>
                <Badge variant="secondary">{snippet.language}</Badge>
              </div>

              {snippet.category && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Category</p>
                  <Badge variant="outline">{snippet.category}</Badge>
                </div>
              )}

              {snippet.folder && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Folder</p>
                  <Badge variant="outline">{snippet.folder}</Badge>
                </div>
              )}

              <div>
                <p className="text-sm text-muted-foreground mb-1">Created</p>
                <p className="text-sm">
                  {new Date(snippet.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {snippet.tags && snippet.tags.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {snippet.tags.map((tagObj) => (
                    <Badge
                      key={tagObj.tag.name}
                      variant="outline"
                      className="text-xs"
                    >
                      {tagObj.tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Code Editor */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">Code</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-150">
              <Editor
                height="100%"
                language={snippet.language.toLowerCase()}
                value={snippet.code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: true },
                  fontSize: 14,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  wordWrap: "on",
                }}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
