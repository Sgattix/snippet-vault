'use client';

import { ChevronRight, ChevronDown, Folder, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FolderContextMenu } from '@/components/FolderContextMenu';
import { useFolderContext } from '@/context/FolderContext';

interface FolderNode {
  _count: number;
  children: Record<string, FolderNode>;
}

interface FolderTreeNodeProps {
  name: string;
  node: FolderNode;
  fullPath: string;
  parentPath?: string;
  onFolderChanged: () => void;
}

export function FolderTreeNode({
  name,
  node,
  fullPath,
  onFolderChanged,
}: FolderTreeNodeProps) {
  const {
    selectedFolder,
    setSelectedFolder,
    expandedFolders,
    toggleFolder,
  } = useFolderContext();

  const isExpanded = expandedFolders.has(fullPath);
  const hasChildren = Object.keys(node.children).length > 0;

  const handleFolderDelete = () => {
    if (selectedFolder === fullPath) {
      setSelectedFolder('Uncategorized');
    }
    onFolderChanged();
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-1 py-1">
        {hasChildren ? (
          <button
            onClick={() => toggleFolder(fullPath)}
            className="p-0 h-5 w-5 flex items-center justify-center hover:bg-gray-200 rounded"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        ) : (
          <div className="h-5 w-5" />
        )}

        <FolderContextMenu
          folderPath={fullPath}
          isSelected={selectedFolder === fullPath}
          onFolderRenamed={onFolderChanged}
          onFolderDeleted={handleFolderDelete}
        >
          <Button
            variant={selectedFolder === fullPath ? 'secondary' : 'ghost'}
            size="sm"
            className="justify-start flex-1 text-left h-auto py-1 cursor-pointer hover:bg-gray-200 rounded dark:hover:bg-neutral-800"
            onClick={() => setSelectedFolder(fullPath)}
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              {isExpanded && hasChildren ? (
                <FolderOpen className="h-4 w-4 shrink-0" />
              ) : (
                <Folder className="h-4 w-4 shrink-0" />
              )}
              <span className="truncate">{name}</span>
              <span className="text-xs text-muted-foreground ml-auto shrink-0">
                ({node._count})
              </span>
            </div>
          </Button>
        </FolderContextMenu>
      </div>

      {isExpanded && hasChildren && (
        <div className="ml-2 border-l border-gray-200 pl-2">
          <FolderTreeNodeList
            nodes={node.children}
            parentPath={fullPath}
            onFolderChanged={onFolderChanged}
          />
        </div>
      )}
    </div>
  );
}

interface FolderTreeNodeListProps {
  nodes: Record<string, FolderNode>;
  parentPath: string;
  onFolderChanged: () => void;
}

function FolderTreeNodeList({
  nodes,
  parentPath,
  onFolderChanged,
}: FolderTreeNodeListProps) {
  return (
    <>
      {Object.entries(nodes).map(([name, node]) => {
        const fullPath = `${parentPath}/${name}`;
        return (
          <FolderTreeNode
            key={fullPath}
            name={name}
            node={node}
            fullPath={fullPath}
            parentPath={parentPath}
            onFolderChanged={onFolderChanged}
          />
        );
      })}
    </>
  );
}
