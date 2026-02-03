"use client";

import { cn } from "@/lib/utils";
import { useFolderContext } from "@/context/FolderContext";
import { FolderTreeHeader } from "@/components/folder-tree/FolderTreeHeader";
import { UncategorizedFolder } from "@/components/folder-tree/UncategorizedFolder";
import { FolderTreeNode } from "@/components/folder-tree/FolderTreeNode";

interface FolderTreeProps {
  onRefresh?: () => void;
  className?: string;
}

export function FolderTree({ onRefresh, className }: FolderTreeProps) {
  const { folders, tree, isLoadingFolders, refreshFolders } =
    useFolderContext();

  const handleFolderChanged = async () => {
    await refreshFolders();
    onRefresh?.();
  };

  if (isLoadingFolders) {
    return (
      <div className="text-sm text-muted-foreground">Loading folders...</div>
    );
  }

  const uncategorizedCount = folders.filter(
    (f) => f === "Uncategorized" || !f,
  ).length;

  return (
    <div className={cn("w-full space-y-2", className)}>
      <FolderTreeHeader onRefresh={onRefresh} />

      <div className="pl-2 space-y-0.5">
        {/* Uncategorized always visible */}
        <UncategorizedFolder count={uncategorizedCount} />

        {/* Render folder tree */}
        {Object.entries(tree).map(([name, node]) => (
          <FolderTreeNode
            key={name}
            name={name}
            node={node}
            fullPath={name}
            onFolderChanged={handleFolderChanged}
          />
        ))}
      </div>
    </div>
  );
}
