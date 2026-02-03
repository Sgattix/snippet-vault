"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { RenameFolderDialog } from "@/components/dialogs/RenameFolderDialog";

interface FolderContextMenuProps {
  folderPath: string;
  isSelected?: boolean;
  onFolderRenamed?: () => void;
  onFolderDeleted?: () => void;
  children: React.ReactNode;
}

export function FolderContextMenu({
  folderPath,
  isSelected,
  onFolderRenamed,
  onFolderDeleted,
  children,
}: FolderContextMenuProps) {
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);

  const handleDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete the folder "${folderPath}"? All snippets will be moved to Uncategorized.`,
      )
    ) {
      return;
    }

    try {
      // Convert folderPath to URL segments: "React/Components" -> "React/Components"
      const url = `/api/snippets/folders/${folderPath.split("/").map(encodeURIComponent).join("/")}`;

      const res = await fetch(url, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success(`Folder "${folderPath}" deleted`);
        onFolderDeleted?.();
      } else {
        const error = await res.json();
        toast.error(error.error || error.message || "Failed to delete folder");
      }
    } catch (error) {
      toast.error("Failed to delete folder");
      console.error(error);
    }
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white">
          <ContextMenuItem onClick={() => setRenameDialogOpen(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Rename
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem onClick={handleDelete} className="text-red-600">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <RenameFolderDialog
        open={renameDialogOpen}
        onOpenChange={setRenameDialogOpen}
        currentPath={folderPath}
        onSuccess={() => {
          setRenameDialogOpen(false);
          onFolderRenamed?.();
        }}
      />
    </>
  );
}
