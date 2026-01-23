"use client";

import { useState } from "react";
import { ConflictResolution } from "@/hooks/useHybridStorage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IconAlertTriangle } from "@tabler/icons-react";
import { Snippet } from "@/types/snippet";
import { MigrationStats } from "../migration-conflict/MigrationStats";
import { MigrationResolutionOptions } from "../migration-conflict/MigrationResolutionOptions";
import { MigrationPreview } from "../migration-conflict/MigrationPreview";

interface MigrationConflictDialogProps {
  open: boolean;
  localSnippets: Snippet[];
  cloudSnippets: Snippet[];
  onResolve: (resolution: ConflictResolution) => void;
  onCancel: () => void;
}

export function MigrationConflictDialog({
  open,
  localSnippets,
  cloudSnippets,
  onResolve,
  onCancel,
}: MigrationConflictDialogProps) {
  const [selectedAction, setSelectedAction] = useState<
    "keep-local" | "keep-cloud" | "merge"
  >("merge");
  const [isResolving, setIsResolving] = useState(false);

  const handleResolve = async () => {
    setIsResolving(true);
    try {
      await onResolve({ action: selectedAction });
    } finally {
      setIsResolving(false);
    }
  };

  const localCount = localSnippets.length;
  const cloudCount = cloudSnippets.length;
  const mergeCount = localCount + cloudCount;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="lg:max-w-2xl w-full bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 h-fit overflow-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <IconAlertTriangle className="h-6 w-6 text-yellow-500" />
            <DialogTitle>Syncing conflict</DialogTitle>
          </div>
          <DialogDescription>
            We found snippets both on your local device and in the cloud. How
            would you like to proceed?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <MigrationStats localCount={localCount} cloudCount={cloudCount} />

          <MigrationResolutionOptions
            selectedAction={selectedAction}
            localCount={localCount}
            cloudCount={cloudCount}
            mergeCount={mergeCount}
            onActionChange={setSelectedAction}
          />

          <MigrationPreview snippets={localSnippets} />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel} disabled={isResolving}>
            Annulla
          </Button>
          <Button onClick={handleResolve} disabled={isResolving}>
            {isResolving ? "Synchronizing..." : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
