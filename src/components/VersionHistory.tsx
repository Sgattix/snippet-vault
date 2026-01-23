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
import { History, RotateCcw, Loader2, Camera } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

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
  variant?: "compact" | "expanded";
}

export function VersionHistory({ snippetId, onRestore, variant = "compact" }: VersionHistoryProps) {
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
      await loadVersions();
    } catch (error) {
      console.error('Error creating snapshot:', error);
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
      {variant === "compact" ? (
        <Tooltip>
          <DialogTrigger asChild>
            <TooltipTrigger asChild>
              <Button 
                variant="outline" 
                size="icon" 
                title="View version history"
                className="hover:bg-blue-50 dark:hover:bg-blue-950"
              >
                <History className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Version history</TooltipContent>
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            className="gap-2"
            title="View version history"
          >
            <History className="w-4 h-4" />
            <span className="hidden sm:inline">Versions</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="lg:max-w-3xl max-w-full bg-white dark:bg-neutral-900 text-black dark:text-white p-4 md:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl md:text-2xl">Version History</DialogTitle>
          <DialogDescription>
            Create snapshots and restore previous versions of this snippet
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-3 border-b border-neutral-200 dark:border-neutral-700">
          <div className="text-sm text-muted-foreground">
            {versions.length} version{versions.length !== 1 ? 's' : ''} available
          </div>
          <Button 
            onClick={handleCreateSnapshot} 
            disabled={isLoading}
            size="sm"
            className={cn(
              "gap-2 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700",
              isLoading && "opacity-60"
            )}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Camera className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Create Snapshot</span>
            <span className="sm:hidden">Snapshot</span>
          </Button>
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground">
                No version history yet. Create a snapshot to get started!
              </p>
            </div>
          ) : (
            versions.map((version) => (
              <div
                key={version.id}
                className="p-3 md:p-4 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        v{version.versionNumber}
                      </Badge>
                      <span className="text-sm font-medium truncate">
                        {version.title}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 text-xs text-muted-foreground">
                      <span>
                        {new Date(version.createdAt).toLocaleString()}
                      </span>
                      {version.user && (
                        <>
                          <span className="hidden sm:inline">by</span>
                          <span>{version.user.username}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={() => handleRestore(version.id)}
                    disabled={restoring === version.id || isLoading}
                    size="sm"
                    variant="outline"
                    className="w-full sm:w-auto mt-2 sm:mt-0"
                  >
                    {restoring === version.id ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                        <span className="hidden sm:inline">Restoring</span>
                        <span className="sm:hidden">...</span>
                      </>
                    ) : (
                      <>
                        <RotateCcw className="w-3 h-3 mr-1.5" />
                        <span className="hidden sm:inline">Restore</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
