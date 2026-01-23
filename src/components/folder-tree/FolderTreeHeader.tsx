'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFolderContext } from '@/context/FolderContext';

interface FolderTreeHeaderProps {
  onRefresh?: () => void;
}

export function FolderTreeHeader({ onRefresh }: FolderTreeHeaderProps) {
  const { refreshFolders } = useFolderContext();

  const handleRefresh = async () => {
    await refreshFolders();
    onRefresh?.();
  };

  return (
    <div className="flex justify-between items-center">
      <h3 className="text-sm font-semibold">
        Folders
        <Badge className="bg-green-500 rounded-2xl text-xs ml-2">BETA</Badge>
      </h3>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleRefresh}
      >
        ↻
      </Button>
    </div>
  );
}
