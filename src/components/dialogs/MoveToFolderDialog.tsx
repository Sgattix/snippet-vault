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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface MoveToFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  snippetId: string;
  currentFolder?: string;
  onSuccess?: () => void;
}

export function MoveToFolderDialog({
  open,
  onOpenChange,
  snippetId,
  currentFolder,
  onSuccess,
}: MoveToFolderDialogProps) {
  const [folders, setFolders] = useState<string[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>('Uncategorized');
  const [customFolder, setCustomFolder] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchFolders();
      setSelectedFolder(currentFolder || 'Uncategorized');
      setCustomFolder('');
      setUseCustom(false);
    }
  }, [open, currentFolder]);

  const fetchFolders = async () => {
    try {
      const res = await fetch('/api/snippets/folders/list');
      if (res.ok) {
        const data = await res.json();
        setFolders(data.folders || []);
      }
    } catch (error) {
      console.error('Failed to fetch folders:', error);
    }
  };

  const handleMove = async () => {
    const targetFolder = useCustom ? customFolder : selectedFolder;

    if (!targetFolder.trim()) {
      toast.error('Please enter a folder name');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/snippets/${snippetId}/move-to-folder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folderPath: targetFolder }),
      });

      if (res.ok) {
        toast.success(`Snippet moved to "${targetFolder}"`);
        onOpenChange(false);
        onSuccess?.();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to move snippet');
      }
    } catch (error) {
      toast.error('Failed to move snippet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-neutral-50 dark:bg-neutral-900 text-black dark:text-white">
        <DialogHeader>
          <DialogTitle>Move Snippet to Folder</DialogTitle>
          <DialogDescription>
            Choose an existing folder or create a new one
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!useCustom && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Folder</label>
              <Select value={selectedFolder} onValueChange={setSelectedFolder}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-neutral-800 bg-neutral-100">
                  <SelectItem value="Uncategorized">Uncategorized</SelectItem>
                  {folders.map((folder) => (
                    <SelectItem key={folder} value={folder}>
                      {folder}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {useCustom && (
            <div className="space-y-2">
              <label className="text-sm font-medium">New Folder Path</label>
              <Input
                placeholder="e.g., Frontend/React"
                value={customFolder}
                onChange={(e) => setCustomFolder(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Use "/" to create nested folders (e.g., "React/Components")
              </p>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setUseCustom(!useCustom);
              setCustomFolder("");
            }}
            className="w-full"
          >
            {useCustom ? "Select existing folder" : "Create new folder"}
          </Button>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button onClick={handleMove} disabled={loading}>
            {loading ? "Moving..." : "Move"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
