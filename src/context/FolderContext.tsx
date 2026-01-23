"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { toast } from "sonner";

interface FolderNode {
  _count: number;
  children: Record<string, FolderNode>;
}

interface FolderContextType {
  selectedFolder: string;
  setSelectedFolder: (folder: string) => void;
  
  folders: string[];
  tree: Record<string, FolderNode>;
  isLoadingFolders: boolean;
  
  expandedFolders: Set<string>;
  toggleFolder: (path: string) => void;
  
  refreshFolders: () => Promise<void>;
}

const FolderContext = createContext<FolderContextType | undefined>(undefined);

export function FolderProvider({ children }: { children: ReactNode }) {
  const [selectedFolder, setSelectedFolder] = useState<string>("Uncategorized");
  const [folders, setFolders] = useState<string[]>([]);
  const [tree, setTree] = useState<Record<string, FolderNode>>({});
  const [isLoadingFolders, setIsLoadingFolders] = useState(true);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["Uncategorized"])
  );

  const refreshFolders = useCallback(async () => {
    try {
      setIsLoadingFolders(true);
      const res = await fetch("/api/snippets/folders/list");
      if (res.ok) {
        const data = await res.json();
        setFolders(data.folders || []);
        setTree(data.tree || {});
      }
    } catch (error) {
      console.error("Failed to fetch folders:", error);
      toast.error("Failed to load folders");
    } finally {
      setIsLoadingFolders(false);
    }
  }, []);

  useEffect(() => {
    refreshFolders();
  }, [refreshFolders]);

  const toggleFolder = useCallback((path: string) => {
    setExpandedFolders((prev) => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(path)) {
        newExpanded.delete(path);
      } else {
        newExpanded.add(path);
      }
      return newExpanded;
    });
  }, []);

  const value = useMemo<FolderContextType>(
    () => ({
      selectedFolder,
      setSelectedFolder,
      folders,
      tree,
      isLoadingFolders,
      expandedFolders,
      toggleFolder,
      refreshFolders,
    }),
    [selectedFolder, folders, tree, isLoadingFolders, expandedFolders, refreshFolders, toggleFolder]
  );

  return (
    <FolderContext.Provider value={value}>
      {children}
    </FolderContext.Provider>
  );
}

export function useFolderContext() {
  const context = useContext(FolderContext);
  if (!context) {
    throw new Error("useFolderContext must be used within a FolderProvider");
  }
  return context;
}
