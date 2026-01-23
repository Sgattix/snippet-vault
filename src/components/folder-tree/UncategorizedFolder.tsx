'use client';

import { Folder } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFolderContext } from '@/context/FolderContext';

interface UncategorizedFolderProps {
  count: number;
}

export function UncategorizedFolder({ count }: UncategorizedFolderProps) {
  const { selectedFolder, setSelectedFolder } = useFolderContext();

  return (
    <Button
      variant={selectedFolder === 'Uncategorized' ? 'secondary' : 'ghost'}
      size="sm"
      className="justify-start w-full text-left h-auto py-1"
      onClick={() => setSelectedFolder('Uncategorized')}
    >
      <Folder className="h-4 w-4 mr-2 shrink-0" />
      <span className="truncate">Uncategorized</span>
      <span className="text-xs text-muted-foreground ml-auto shrink-0">
        ({count})
      </span>
    </Button>
  );
}
