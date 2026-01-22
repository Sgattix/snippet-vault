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
import { Loader2, Share2, Copy, Trash2, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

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
}

export function ShareManagement({ snippetId }: ShareManagementProps) {
  const [shares, setShares] = useState<Share[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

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

  const handleCopyLink = (shareToken: string) => {
    const shareUrl = `${window.location.origin}/snippets/share/${shareToken}`;
    try {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Share link copied to clipboard");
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

  const isExpired = (expiresAt?: Date) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="icon" title="Manage shares" className="bg-neutral-200 dark:bg-neutral-700">
          <Share2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="lg:max-w-2xl max-w-full bg-neutral-50 dark:bg-neutral-800 text-black dark:text-white">
        <DialogHeader>
          <DialogTitle>Share Snippet</DialogTitle>
          <DialogDescription>
            Create and manage public share links for this snippet
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Button
            onClick={handleCreateShare}
            disabled={isCreating || isLoading}
            className="w-full"
          >
            {isCreating && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            <LinkIcon className="w-4 h-4 mr-2" />
            Create New Share Link
          </Button>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : shares.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No share links yet
              </p>
            ) : (
              shares.map((share) => {
                const expired = isExpired(share.expiresAt);
                return (
                  <div
                    key={share.id}
                    className={`p-3 border rounded-lg space-y-2 ${
                      expired ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={share.isPublic ? "default" : "secondary"}
                          >
                            {share.isPublic ? "Public" : "Private"}
                          </Badge>
                          <Badge variant="outline">
                            {share.accessLevel === "read" ? "Read-only" : "Edit"}
                          </Badge>
                          {expired && (
                            <Badge variant="destructive">Expired</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <code className="bg-muted px-2 py-1 rounded text-xs font-mono flex-1 truncate">
                            {share.shareToken.substring(0, 16)}...
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyLink(share.shareToken)}
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                        {share.expiresAt && (
                          <p className="text-xs text-muted-foreground">
                            {expired ? "Expired" : "Expires"}:{" "}
                            {format(
                              new Date(share.expiresAt),
                              "MMM dd, yyyy HH:mm"
                            )}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteShare(share.id)}
                        disabled={isDeleting === share.id}
                      >
                        {isDeleting === share.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3 text-destructive" />
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {shares.length > 0 && (
            <Button
              variant="outline"
              onClick={handleRevokeAll}
              disabled={isLoading}
              className="w-full text-destructive"
            >
              Revoke All Shares
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
