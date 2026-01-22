import { useState } from "react";
import { snippetApi } from "@/services/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ConflictData {
  clientVersion: number;
  serverVersion: number;
  clientCode: string;
  serverCode: string;
  clientTitle: string;
  serverTitle: string;
  clientDescription?: string;
  serverDescription?: string;
  timestamp: string;
}

interface ConflictResolutionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  snippetId: string;
  conflict: ConflictData;
  onResolved?: () => void;
}

export function ConflictResolutionDialog({
  isOpen,
  onOpenChange,
  snippetId,
  conflict,
  onResolved,
}: ConflictResolutionDialogProps) {
  const [resolving, setResolving] = useState<"client" | "server" | null>(null);
  const [selectedTab, setSelectedTab] = useState<"comparison" | "code">(
    "comparison"
  );

  const handleResolve = async (resolution: "client" | "server") => {
    try {
      setResolving(resolution);
      await snippetApi.resolveConflict(snippetId, {
        resolution,
      });
      toast.success(`Conflict resolved - kept ${resolution} version`);
      onOpenChange(false);
      onResolved?.();
    } catch (error) {
      toast.error("Failed to resolve conflict");
    } finally {
      setResolving(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-96 overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <X className="w-5 h-5 text-red-500" />
            Sync Conflict Detected
          </DialogTitle>
          <DialogDescription>
            This snippet was modified both locally and on the server. Choose
            which version to keep.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={selectedTab}
          onValueChange={(v) => setSelectedTab(v as "comparison" | "code")}
        >
          <TabsList>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
            <TabsTrigger value="code">Code Diff</TabsTrigger>
          </TabsList>

          <TabsContent value="comparison" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Your (Local) Version */}
              <div className="space-y-2 p-3 border rounded-lg bg-blue-50 dark:bg-blue-950">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm text-blue-900 dark:text-blue-100">
                    Your Version (Local)
                  </h3>
                  <Badge variant="secondary">v{conflict.clientVersion}</Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground">Title:</span>
                    <p className="font-medium">{conflict.clientTitle}</p>
                  </div>

                  {conflict.clientDescription && (
                    <div>
                      <span className="text-xs text-muted-foreground">
                        Description:
                      </span>
                      <p className="text-xs">{conflict.clientDescription}</p>
                    </div>
                  )}

                  <div>
                    <span className="text-xs text-muted-foreground">
                      Code Preview:
                    </span>
                    <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-24">
                      {conflict.clientCode.split("\n").slice(0, 10).join("\n")}
                    </pre>
                  </div>
                </div>

                <Button
                  onClick={() => handleResolve("client")}
                  disabled={resolving !== null}
                  className="w-full mt-2"
                  variant="default"
                >
                  {resolving === "client" && (
                    <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                  )}
                  <Check className="w-3 h-3 mr-2" />
                  Keep Your Version
                </Button>
              </div>

              {/* Server Version */}
              <div className="space-y-2 p-3 border rounded-lg bg-green-50 dark:bg-green-950">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-sm text-green-900 dark:text-green-100">
                    Server Version
                  </h3>
                  <Badge variant="secondary">v{conflict.serverVersion}</Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground">Title:</span>
                    <p className="font-medium">{conflict.serverTitle}</p>
                  </div>

                  {conflict.serverDescription && (
                    <div>
                      <span className="text-xs text-muted-foreground">
                        Description:
                      </span>
                      <p className="text-xs">{conflict.serverDescription}</p>
                    </div>
                  )}

                  <div>
                    <span className="text-xs text-muted-foreground">
                      Code Preview:
                    </span>
                    <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-24">
                      {conflict.serverCode.split("\n").slice(0, 10).join("\n")}
                    </pre>
                  </div>
                </div>

                <Button
                  onClick={() => handleResolve("server")}
                  disabled={resolving !== null}
                  className="w-full mt-2"
                  variant="outline"
                >
                  {resolving === "server" && (
                    <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                  )}
                  <Check className="w-3 h-3 mr-2" />
                  Keep Server Version
                </Button>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Last conflict: {formatDate(conflict.timestamp)}
            </p>
          </TabsContent>

          <TabsContent value="code" className="space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold mb-2">Your Code</h3>
                <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-64 font-mono">
                  {conflict.clientCode}
                </pre>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-2">Server Code</h3>
                <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-64 font-mono">
                  {conflict.serverCode}
                </pre>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
