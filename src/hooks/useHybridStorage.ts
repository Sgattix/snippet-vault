import { useCallback, useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import {
  Snippet,
  CreateSnippetInput,
  UpdateSnippetInput,
  generateUUID,
} from "@/types/snippet";
import { snippetService } from "@/services/snippet";

export type SyncStatus = "idle" | "syncing" | "synced" | "error" | "offline";

export interface ConflictResolution {
  action: "keep-local" | "keep-cloud" | "merge";
  snippets?: Snippet[];
}

export interface UseHybridStorageReturn {
  snippets: Snippet[];
  isLoading: boolean;
  syncStatus: SyncStatus;
  createSnippet: (input: CreateSnippetInput) => Promise<void>;
  updateSnippet: (id: string, updates: UpdateSnippetInput) => Promise<void>;
  deleteSnippet: (id: string) => Promise<void>;
  getSnippetById: (id: string) => Snippet | undefined;
  bulkImportSnippets: (snippetList: Snippet[]) => Promise<void>;
  syncWithCloud: () => Promise<void>;
  hasLocalData: () => boolean;
  onConflictResolved?: (resolution: ConflictResolution) => void;
  conflictData?: { localSnippets: Snippet[]; cloudSnippets: Snippet[] } | null;
  migrateToCloud: (
    localSnippets: Snippet[],
    resolution?: ConflictResolution,
  ) => Promise<any>;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  setPage: (page: number) => void;
  setItemsPerPage: (limit: number) => void;
}

const LOCAL_STORAGE_KEY = "snippetvault_snippets";
const MIGRATION_FLAG_KEY = "snippetvault_migration_done";
const OFFLINE_QUEUE_KEY = "snippetvault_offline_queue";

interface OfflineOperation {
  id: string;
  type: "create" | "update" | "delete";
  data: any;
  timestamp: number;
}

export function useHybridStorage(): UseHybridStorageReturn {
  const { data: session, status: sessionStatus } = useSession();
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [offlineQueue, setOfflineQueue] = useState<OfflineOperation[]>([]);
  const [conflictData, setConflictData] = useState<{
    localSnippets: Snippet[];
    cloudSnippets: Snippet[];
  } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const isAuthenticated =
    sessionStatus === "authenticated" && !!session?.accessToken;
  const migrationInProgress = useRef(false);
  const initialLoadDone = useRef(false);

  const loadFromLocal = useCallback((): Snippet[] => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error("Error loading from localStorage:", error);
      return [];
    }
  }, []);

  const saveToLocal = useCallback((data: Snippet[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }, []);

  const hasLocalData = useCallback((): boolean => {
    const localSnippets = loadFromLocal();
    return localSnippets.length > 0;
  }, [loadFromLocal]);

  const loadOfflineQueue = useCallback((): OfflineOperation[] => {
    try {
      const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error("Error loading offline queue:", error);
      return [];
    }
  }, []);

  const saveOfflineQueue = useCallback((queue: OfflineOperation[]) => {
    try {
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error("Error saving offline queue:", error);
    }
  }, []);

  const addToOfflineQueue = useCallback(
    (operation: Omit<OfflineOperation, "timestamp">) => {
      const newOp: OfflineOperation = {
        ...operation,
        timestamp: Date.now(),
      };
      setOfflineQueue((prev) => {
        const updated = [...prev, newOp];
        saveOfflineQueue(updated);
        return updated;
      });
    },
    [saveOfflineQueue],
  );

  const convertBackendToFrontend = (backendSnippet: any): Snippet => {
    return {
      id: backendSnippet.id,
      title: backendSnippet.title,
      description: backendSnippet.description || "",
      code: backendSnippet.code,
      language: backendSnippet.language,
      tags: backendSnippet.tags || [],
      category: backendSnippet.category,
      isFavorite: backendSnippet.isFavorite || false,
      folder: backendSnippet.folder,
      createdAt: backendSnippet.createdAt,
      updatedAt: backendSnippet.updatedAt,
    };
  };

  const convertFrontendToBackend = (
    snippet: Snippet | CreateSnippetInput,
  ): any => {
    return {
      title: snippet.title,
      description: snippet.description,
      code: snippet.code,
      language: snippet.language,
      tags: snippet.tags,
      category: snippet.category,
      isFavourite: snippet.isFavorite,
      folder: "folder" in snippet ? snippet.folder : undefined,
    };
  };

  const fetchFromCloud = useCallback(
    async (
      page = 1,
      limit = 20,
    ): Promise<{ snippets: Snippet[]; total: number }> => {
      try {
        const response = await snippetService.getAll({ page, limit });
        setTotalItems(response.total);
        return {
          snippets: response.data.map(convertBackendToFrontend),
          total: response.total,
        };
      } catch (error) {
        console.error("Error fetching from cloud:", error);
        throw error;
      }
    },
    [],
  );

  const syncWithCloud = useCallback(async () => {
    if (!isAuthenticated) {
      console.log("Not authenticated, skipping sync");
      throw new Error("Not authenticated");
    }

    setSyncStatus("syncing");

    try {
      const queue = loadOfflineQueue();

      for (const operation of queue) {
        try {
          switch (operation.type) {
            case "create":
              await snippetService.create(
                convertFrontendToBackend(operation.data),
              );
              break;
            case "update":
              await snippetService.update(
                operation.data.id,
                convertFrontendToBackend(operation.data),
              );
              break;
            case "delete":
              await snippetService.delete(operation.data.id);
              break;
          }
        } catch (error) {
          console.error(`Failed to sync operation ${operation.type}:`, error);
          continue;
        }
      }

      setOfflineQueue([]);
      saveOfflineQueue([]);

      const { snippets: cloudSnippets } = await fetchFromCloud(
        currentPage,
        itemsPerPage,
      );
      setSnippets(cloudSnippets);
      saveToLocal(cloudSnippets);

      setSyncStatus("synced");
      setTimeout(() => setSyncStatus("idle"), 2000);
    } catch (error) {
      console.error("Sync error:", error);
      setSyncStatus("error");
      setTimeout(() => setSyncStatus("idle"), 3000);
    }
  }, [
    isAuthenticated,
    loadOfflineQueue,
    saveOfflineQueue,
    fetchFromCloud,
    saveToLocal,
  ]);

  // Migrate local data to cloud
  const migrateToCloud = useCallback(
    async (localSnippets: Snippet[], resolution?: ConflictResolution) => {
      if (migrationInProgress.current) return;
      migrationInProgress.current = true;

      try {
        setSyncStatus("syncing");

        // Check if there's already data in the cloud
        const { snippets: cloudSnippets } = await fetchFromCloud(1, 1000); // Fetch all for migration check

        if (cloudSnippets.length > 0 && !resolution) {
          // There's a conflict - we need user input
          // Save conflict data to state so UI can show dialog
          setConflictData({ localSnippets, cloudSnippets });
          migrationInProgress.current = false;
          return { conflict: true, localSnippets, cloudSnippets };
        }

        let snippetsToMigrate: Snippet[] = localSnippets;

        // Handle conflict resolution
        if (resolution) {
          switch (resolution.action) {
            case "keep-local":
              // Delete all cloud snippets and upload local ones
              for (const cloudSnippet of cloudSnippets) {
                await snippetService.delete(cloudSnippet.id);
              }
              snippetsToMigrate = localSnippets;
              break;
            case "keep-cloud":
              // Keep cloud data, discard local
              snippetsToMigrate = [];
              break;
            case "merge":
              // Upload only local snippets that don't exist in cloud
              const cloudIds = new Set(cloudSnippets.map((s) => s.id));
              snippetsToMigrate = localSnippets.filter(
                (s) => !cloudIds.has(s.id),
              );
              break;
          }
        }

        // Upload snippets to cloud
        for (const snippet of snippetsToMigrate) {
          await snippetService.create(convertFrontendToBackend(snippet));
        }

        // Mark migration as done
        localStorage.setItem(MIGRATION_FLAG_KEY, "true");

        // Fetch fresh data from cloud
        const { snippets: updatedCloudSnippets } = await fetchFromCloud(
          currentPage,
          itemsPerPage,
        );
        setSnippets(updatedCloudSnippets);
        saveToLocal(updatedCloudSnippets);

        setSyncStatus("synced");
        setTimeout(() => setSyncStatus("idle"), 2000);

        migrationInProgress.current = false;
        return { conflict: false };
      } catch (error) {
        console.error("Migration error:", error);
        setSyncStatus("error");
        migrationInProgress.current = false;
        throw error;
      }
    },
    [fetchFromCloud, saveToLocal],
  );

  // Initial load
  useEffect(() => {
    if (initialLoadDone.current) return;

    const initializeStorage = async () => {
      setIsLoading(true);

      if (isAuthenticated) {
        // User is authenticated - check if migration is needed
        const localSnippets = loadFromLocal();
        const migrationDone =
          localStorage.getItem(MIGRATION_FLAG_KEY) === "true";

        if (localSnippets.length > 0 && !migrationDone) {
          // Need to migrate - this will trigger the conflict dialog in UI
          const result = await migrateToCloud(localSnippets);
          if (result?.conflict) {
            // Set local data temporarily until conflict is resolved
            setSnippets(localSnippets);
          }
        } else {
          // Just load from cloud
          try {
            const { snippets: cloudSnippets } = await fetchFromCloud(
              currentPage,
              itemsPerPage,
            );
            setSnippets(cloudSnippets);
            saveToLocal(cloudSnippets); // Keep local backup

            // Load offline queue
            const queue = loadOfflineQueue();
            setOfflineQueue(queue);

            // Sync offline changes if any
            if (queue.length > 0) {
              await syncWithCloud();
            }
          } catch (error) {
            console.error("Error loading from cloud:", error);
            // Fallback to local data
            setSnippets(localSnippets);
            setSyncStatus("offline");
          }
        }
      } else {
        // User not authenticated - use localStorage
        const localSnippets = loadFromLocal();
        setSnippets(localSnippets);
        setSyncStatus("offline");
      }

      setIsLoading(false);
      initialLoadDone.current = true;
    };

    if (sessionStatus !== "loading") {
      initializeStorage();
    }
  }, [
    isAuthenticated,
    sessionStatus,
    loadFromLocal,
    fetchFromCloud,
    saveToLocal,
    migrateToCloud,
    loadOfflineQueue,
    syncWithCloud,
  ]);

  // CRUD operations
  const createSnippet = useCallback(
    async (input: CreateSnippetInput) => {
      const newSnippet: Snippet = {
        ...input,
        id: generateUUID(), // Generate UUID immediately
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Optimistic update
      setSnippets((prev) => [...prev, newSnippet]);
      saveToLocal([...snippets, newSnippet]);

      if (isAuthenticated) {
        try {
          setSyncStatus("syncing");
          const cloudSnippet = await snippetService.create(
            convertFrontendToBackend(newSnippet),
          );
          const convertedSnippet = convertBackendToFrontend(cloudSnippet);

          // Update with cloud data (should have same UUID)
          setSnippets((prev) =>
            prev.map((s) => (s.id === newSnippet.id ? convertedSnippet : s)),
          );
          saveToLocal(
            snippets.map((s) =>
              s.id === newSnippet.id ? convertedSnippet : s,
            ),
          );

          setSyncStatus("synced");
          setTimeout(() => setSyncStatus("idle"), 1000);
        } catch (error) {
          console.error("Error creating snippet in cloud:", error);
          addToOfflineQueue({
            id: newSnippet.id,
            type: "create",
            data: newSnippet,
          });
          setSyncStatus("offline");
        }
      }
    },
    [isAuthenticated, snippets, saveToLocal, addToOfflineQueue],
  );

  const updateSnippet = useCallback(
    async (id: string, updates: UpdateSnippetInput) => {
      const updatedSnippet = {
        ...snippets.find((s) => s.id === id)!,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      // Optimistic update
      const updatedSnippets = snippets.map((s) =>
        s.id === id ? updatedSnippet : s,
      );
      setSnippets(updatedSnippets);
      saveToLocal(updatedSnippets);

      if (isAuthenticated) {
        try {
          setSyncStatus("syncing");
          // UUID strings are always valid, just sync them directly
          await snippetService.update(
            id,
            convertFrontendToBackend(updatedSnippet),
          );
          setSyncStatus("synced");
          setTimeout(() => setSyncStatus("idle"), 1000);
        } catch (error) {
          console.error("Error updating snippet in cloud:", error);
          addToOfflineQueue({ id, type: "update", data: updatedSnippet });
          setSyncStatus("offline");
        }
      }
    },
    [isAuthenticated, snippets, saveToLocal, addToOfflineQueue],
  );

  const deleteSnippet = useCallback(
    async (id: string) => {
      // Optimistic update
      const updatedSnippets = snippets.filter((s) => s.id !== id);
      setSnippets(updatedSnippets);
      saveToLocal(updatedSnippets);

      if (isAuthenticated) {
        try {
          setSyncStatus("syncing");
          // Pass UUID string directly to delete
          await snippetService.delete(id);
          setSyncStatus("synced");
          setTimeout(() => setSyncStatus("idle"), 1000);
        } catch (error) {
          console.error("Error deleting snippet from cloud:", error);
          addToOfflineQueue({ id, type: "delete", data: { id } });
          setSyncStatus("offline");
        }
      }
    },
    [isAuthenticated, snippets, saveToLocal, addToOfflineQueue],
  );

  const getSnippetById = useCallback(
    (id: string) => {
      return snippets.find((s) => s.id === id);
    },
    [snippets],
  );

  const bulkImportSnippets = useCallback(
    async (snippetList: Snippet[]) => {
      const existingIds = new Set(snippets.map((s) => s.id));
      const newSnippets = snippetList
        .filter((s) => !existingIds.has(s.id))
        .map((s) => ({
          ...s,
          updatedAt: new Date().toISOString(),
        }));

      const updatedSnippets = [...snippets, ...newSnippets];
      setSnippets(updatedSnippets);
      saveToLocal(updatedSnippets);

      if (isAuthenticated) {
        try {
          setSyncStatus("syncing");
          for (const snippet of newSnippets) {
            await snippetService.create(convertFrontendToBackend(snippet));
          }
          setSyncStatus("synced");
          setTimeout(() => setSyncStatus("idle"), 2000);
        } catch (error) {
          console.error("Error importing snippets to cloud:", error);
          setSyncStatus("offline");
        }
      }
    },
    [isAuthenticated, snippets, saveToLocal],
  );

  const setPage = useCallback(
    async (page: number) => {
      if (!isAuthenticated) {
        setCurrentPage(page);
        return;
      }
      setCurrentPage(page);
      try {
        const { snippets: cloudSnippets } = await fetchFromCloud(
          page,
          itemsPerPage,
        );
        setSnippets(cloudSnippets);
        saveToLocal(cloudSnippets);
      } catch (error) {
        console.error("Error fetching page:", error);
      }
    },
    [isAuthenticated, itemsPerPage, fetchFromCloud, saveToLocal],
  );

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return {
    snippets,
    isLoading,
    syncStatus,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    getSnippetById,
    bulkImportSnippets,
    syncWithCloud,
    hasLocalData,
    conflictData,
    migrateToCloud,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    setPage,
    setItemsPerPage,
  };
}
