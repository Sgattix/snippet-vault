'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RenameFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPath: string;
  onSuccess?: () => void;
}

export function RenameFolderDialog({
  open,
  onOpenChange,
  currentPath,
  onSuccess,
}: RenameFolderDialogProps) {
  const [newPath, setNewPath] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setNewPath(currentPath);
      setLoading(false);
    }
  }, [open, currentPath]);

  const handleRename = async () => {
    if (!newPath.trim()) {
      toast.error('Please enter a folder name');
      return;
    }

    if (newPath === currentPath) {
      toast.info('No changes made');
      onOpenChange(false);
      return;
    }

    setLoading(true);
    try {
      // Convert currentPath to URL segments: "React/Components" -> "React/Components"
      const url = `/api/snippets/folders/${currentPath.split('/').map(encodeURIComponent).join('/')}`;
      
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPath }),
      });

      if (res.ok) {
        toast.success(`Folder renamed to "${newPath}"`);
        onOpenChange(false);
        onSuccess?.();
      } else {
        const error = await res.json();
        toast.error(error.error || error.message || 'Failed to rename folder');
      }
    } catch (error) {
      toast.error('Failed to rename folder');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white">
        <DialogHeader>
          <DialogTitle>Rename Folder</DialogTitle>
          <DialogDescription>
            Enter a new name for the folder
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Folder Path</label>
            <Input
              placeholder="e.g., Frontend/React"
              value={newPath}
              onChange={(e) => setNewPath(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Use "/" to create nested folders (e.g., "React/Components")
            </p>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button onClick={handleRename} disabled={loading}>
            {loading ? 'Renaming...' : 'Rename'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
