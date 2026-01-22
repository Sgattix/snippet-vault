import { useState, useEffect } from "react";
import { snippetApi } from "@/services/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { History, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface Version {
  id: string;
  versionNumber: number;
  createdAt: string;
  changeNote?: string;
  user?: {
    id: number;
    username: string;
  };
  title: string;
  code: string;
}

interface VersionHistoryProps {
  snippetId: string;
  onRestore?: () => void;
}

export function VersionHistory({ snippetId, onRestore }: VersionHistoryProps) {
  const [versions, setVersions] = useState<Version[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadVersions();
    }
  }, [isOpen]);

  const loadVersions = async () => {
    try {
      setIsLoading(true);
      const data = await snippetApi.getVersionHistory(snippetId);
      setVersions(data as Version[]);
    } catch (error) {
      toast.error("Failed to load version history");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSnapshot = async () => {
    try {
      setIsLoading(true);
      await snippetApi.createVersion(snippetId);
      toast.success("Snapshot created successfully");
      loadVersions();
    } catch (error) {
      toast.error("Failed to create snapshot");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async (versionId: string) => {
    try {
      setRestoring(versionId);
      await snippetApi.restoreVersion(snippetId, versionId);
      toast.success("Snippet restored successfully");
      onRestore?.();
      setIsOpen(false);
    } catch (error) {
      toast.error("Failed to restore version");
    } finally {
      setRestoring(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="icon" title="View version history" className="bg-neutral-200 dark:bg-neutral-700">
          <History className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="lg:max-w-2xl max-w-full bg-neutral-50 dark:bg-neutral-800 text-black dark:text-white">
        <DialogHeader>
          <DialogTitle>Version History</DialogTitle>
          <DialogDescription>
            View and restore previous versions of this snippet
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end mb-4">
          <Button 
            onClick={handleCreateSnapshot} 
            disabled={isLoading}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            Create Snapshot
          </Button>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : versions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No version history yet
            </p>
          ) : (
            versions.map((version) => (
              <div
                key={version.id}
                className="p-3 border rounded-lg space-y-2 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary">v{version.versionNumber}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(version.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm font-medium">{version.title}</p>
                    {version.changeNote && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {version.changeNote}
                      </p>
                    )}
                    {version.user && (
                      <p className="text-xs text-muted-foreground">
                        by {version.user.username}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRestore(version.id)}
                    disabled={restoring === version.id}
                  >
                    {restoring === version.id ? (
                      <Loader2 className="w-3 h-3 animate-spin mr-1" />
                    ) : (
                      <RotateCcw className="w-3 h-3 mr-1" />
                    )}
                    Restore
                  </Button>
                </div>
                <div className="text-xs bg-muted p-2 rounded overflow-hidden max-h-20 overflow-y-auto font-mono text-muted-foreground">
                  {version.code.split("\n").slice(0, 3).join("\n")}
                  {version.code.split("\n").length > 3 && "..."}
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
