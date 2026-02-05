'use client';

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from '@/components/ui/context-menu';
import { useState } from 'react';
import { useRouter } from "next/navigation";
import { MoveToFolderDialog } from "./dialogs/MoveToFolderDialog";
import { FolderOpen, Copy, Trash2, Heart, Eye } from "lucide-react";

interface SnippetContextMenuProps {
  snippetId: string;
  snippetTitle: string;
  currentFolder?: string;
  isFavorite?: boolean;
  onDelete?: () => void;
  onToggleFavorite?: () => void;
  onCopy?: () => void;
  onMoveSuccess?: () => void;
  children: React.ReactNode;
}

export function SnippetContextMenu({
  snippetId,
  snippetTitle,
  currentFolder,
  isFavorite,
  onDelete,
  onToggleFavorite,
  onCopy,
  onMoveSuccess,
  children,
}: SnippetContextMenuProps) {
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white">
          <ContextMenuItem
            onClick={() => router.push(`/snippets/${snippetId}`)}
          >
            <Eye className="mr-2 h-4 w-4" />
            View Snippet
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem onClick={() => setMoveDialogOpen(true)}>
            <FolderOpen className="mr-2 h-4 w-4" />
            Move to Folder
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem onClick={onToggleFavorite}>
            <Heart
              className={`mr-2 h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`}
            />
            {isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          </ContextMenuItem>

          <ContextMenuItem onClick={onCopy}>
            <Copy className="mr-2 h-4 w-4" />
            Copy Code
          </ContextMenuItem>

          <ContextMenuSeparator />

          <ContextMenuItem onClick={onDelete} className="text-red-600">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <MoveToFolderDialog
        open={moveDialogOpen}
        onOpenChange={setMoveDialogOpen}
        snippetId={snippetId}
        currentFolder={currentFolder}
        onSuccess={() => {
          setMoveDialogOpen(false);
          onMoveSuccess?.();
        }}
      />
    </>
  );
}
