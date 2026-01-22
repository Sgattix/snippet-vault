'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { snippetApi } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Editor from '@monaco-editor/react';

interface SharedSnippet {
  snippet: {
    id: string;
    title: string;
    description?: string;
    code: string;
    language: string;
    category?: string;
    author: {
      id: number;
      username: string;
    };
    tags: Array<{ name: string }>;
  };
  isPublic: boolean;
  accessLevel: string;
}

export default function SharedSnippetPage() {
  const params = useParams();
  const shareToken = params.token as string;
  const [snippet, setSnippet] = useState<SharedSnippet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSharedSnippet = async () => {
      try {
        setIsLoading(true);
        const data = await snippetApi.getSharedSnippet(shareToken);
        setSnippet(data as SharedSnippet);
      } catch (err: any) {
        setError(err.message || 'Failed to load shared snippet');
      } finally {
        setIsLoading(false);
      }
    };

    if (shareToken) {
      loadSharedSnippet();
    }
  }, [shareToken]);

  const handleCopy = async () => {
    if (snippet?.snippet.code) {
      try {
        await navigator.clipboard.writeText(snippet.snippet.code);
        toast.success('Code copied to clipboard!');
      } catch {
        toast.error('Failed to copy');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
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
            <p className="text-muted-foreground">{error || 'Snippet not found'}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { snippet: data } = snippet;


  return (
    <div className="min-h-screen bg-background w-2/3 bg-neutral-50 dark:bg-neutral-900 dark:text-white transition-all duration-500 rounded-2xl shadow-lg overflow-hidden mx-auto p-10">
      <div className="container py-6 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">{data.title}</h1>
              <p className="text-muted-foreground">
                Shared by <span className="font-semibold">{data.author.username}</span>
              </p>
            </div>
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
          <CardContent className="space-y-3">
            {data.description && (
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="text-sm">{data.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Language</p>
                <Badge variant="secondary">{data.language}</Badge>
              </div>
              {data.category && (
                <div>
                  <p className="text-sm text-muted-foreground">Category</p>
                  <Badge variant="outline">{data.category}</Badge>
                </div>
              )}
            </div>

            {data.tags && data.tags.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Tags</p>
                <div className="flex flex-wrap gap-2">
                  {data.tags.map((tag) => (
                    <Badge key={tag.name} variant="outline" className="text-xs">
                      {tag.name}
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
          <CardContent className="p-0 h-96">
            <Editor
              height="100%"
              language={data.language.toLowerCase()}
              value={data.code}
              theme="vs-dark"
              options={{
                readOnly: true,
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
