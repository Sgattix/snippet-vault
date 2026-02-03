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
import { Badge } from "@/components/ui/badge";
import { Loader2, Share2, Copy, Trash2, Link as LinkIcon, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface Share {
  id: string;
  shareToken: string;
  isPublic: boolean;
  accessLevel: "read" | "write";
  expiresAt?: Date;
  createdAt: string;
}

interface ShareManagementProps {
  snippetId: string;
  variant?: "compact" | "expanded";
}

export function ShareManagement({ snippetId, variant = "compact" }: ShareManagementProps) {
  const [shares, setShares] = useState<Share[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadShares();
    }
  }, [isOpen]);

  const loadShares = async () => {
    try {
      setIsLoading(true);
      const data = await snippetApi.listShares(snippetId);
      setShares(data as Share[]);
    } catch (error) {
      toast.error("Failed to load shares");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateShare = async () => {
    try {
      setIsCreating(true);
      const share = await snippetApi.createShare(snippetId, {
        isPublic: true,
        accessLevel: "read",
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      });
      setShares([...shares, share as Share]);
      toast.success("Share link created");
    } catch (error) {
      toast.error("Failed to create share link");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteShare = async (shareId: string) => {
    try {
      setIsDeleting(shareId);
      await snippetApi.deleteShare(shareId);
      setShares(shares.filter((s) => s.id !== shareId));
      toast.success("Share link revoked");
    } catch (error) {
      toast.error("Failed to revoke share");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleCopyLink = async (shareToken: string) => {
    const shareUrl = `${window.location.origin}/snippets/share/${shareToken}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(shareToken);
      setTimeout(() => setCopiedId(null), 2000);
      toast.success("Share link copied!");
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleRevokeAll = async () => {
    if (!window.confirm("Revoke all share links?")) return;
    try {
      setIsLoading(true);
      await snippetApi.revokeAllShares(snippetId);
      setShares([]);
      toast.success("All shares revoked");
    } catch (error) {
      toast.error("Failed to revoke shares");
    } finally {
      setIsLoading(false);
    }
  };

  const isExpired = (expiresAt?: Date | string) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const formatDate = (date?: Date | string) => {
    if (!date) return "Never";
    try {
      const d = new Date(date);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Invalid";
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
                title="Manage shares"
                className="hover:bg-purple-50 dark:hover:bg-purple-950"
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
          </DialogTrigger>
          <TooltipContent>Share snippet</TooltipContent>
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            className="gap-2"
            title="Manage shares"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="lg:max-w-3xl max-w-full bg-white dark:bg-neutral-900 text-black dark:text-white p-4 md:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl md:text-2xl">Share Snippet</DialogTitle>
          <DialogDescription>
            Create and manage public share links for this snippet
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Button
            onClick={handleCreateShare}
            disabled={isCreating || isLoading}
            className={cn(
              "w-full gap-2 bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700",
              (isCreating || isLoading) && "opacity-60"
            )}
          >
            {isCreating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LinkIcon className="w-4 h-4" />
            )}
            Create Share Link
          </Button>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : shares.length === 0 ? (
              <div className="text-center py-12">
                <Share2 className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">
                  No share links yet. Create one to share this snippet!
                </p>
              </div>
            ) : (
              shares.map((share) => {
                const expired = isExpired(share.expiresAt);
                return (
                  <div
                    key={share.id}
                    className={cn(
                      "p-3 md:p-4 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors",
                      expired && "opacity-50"
                    )}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
                      <div className="flex-1 space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-xs",
                              expired && "line-through"
                            )}
                          >
                            {share.accessLevel === "read" ? "🔍 View Only" : "✏️ Can Edit"}
                          </Badge>
                          {expired && (
                            <Badge variant="destructive" className="text-xs">Expired</Badge>
                          )}
                          {!expired && (
                            <Badge variant="secondary" className="text-xs">Active</Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          <p>Expires: {formatDate(share.expiresAt)}</p>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          <p>{window.location.origin}/snippets/share/${share.shareToken}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 w-full sm:w-auto">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => handleCopyLink(share.shareToken)}
                              disabled={expired}
                              className="flex-1 sm:flex-initial"
                            >
                              {copiedId === share.shareToken ? (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            {copiedId === share.shareToken ? "Copied!" : "Copy link"}
                          </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={() => handleDeleteShare(share.id)}
                              disabled={isDeleting === share.id}
                              className="flex-1 sm:flex-initial"
                            >
                              {isDeleting === share.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Revoke link</TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {shares.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleRevokeAll}
              disabled={isLoading || isDeleting !== null}
              className="w-full"
            >
              Revoke All Links
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
