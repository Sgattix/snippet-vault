import { useCallback, useRef, useState, useEffect } from "react";
import { snippetApi } from "@/services/api";
import { Snippet } from "@/types/snippet";
import { toast } from "sonner";

export interface ConflictData {
  clientVersion: number;
  serverVersion: number;
  clientCode: string;
  serverCode: string;
  clientTitle: string;
  serverTitle: string;
  clientDescription?: string;
  serverDescription?: string;
  timestamp: string;
}

interface SyncResult {
  status: "synced" | "conflict";
  conflict?: ConflictData;
  snippet?: Snippet;
}

export type SyncStatus = "synced" | "syncing" | "conflict" | "offline";

interface UseSyncReturn {
  syncStatus: SyncStatus;
  isOnline: boolean;
  lastSyncedAt: Date | null;
  conflict: ConflictData | null;
  syncSnippet: (snippet: Snippet) => Promise<SyncResult | null>;
  resolveConflict: (
    snippetId: string,
    resolution: "client" | "server",
  ) => Promise<void>;
  pendingSyncs: number;
}

export function useSync(): UseSyncReturn {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("synced");
  const [isOnline, setIsOnline] = useState(
    typeof window !== "undefined" ? navigator.onLine : true,
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [conflict, setConflict] = useState<ConflictData | null>(null);
  const [pendingSyncs, setPendingSyncs] = useState(0);
  const syncQueueRef = useRef<Snippet[]>([]);
  const syncInProgressRef = useRef(false);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Process pending syncs when coming back online
      processPendingSyncs();
    };

    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const processPendingSyncs = useCallback(async () => {
    while (syncQueueRef.current.length > 0) {
      const snippet = syncQueueRef.current.shift();
      if (snippet) {
        await syncSnippet(snippet);
      }
    }
    setPendingSyncs(0);
  }, []);

  const syncSnippet = useCallback(
    async (snippet: Snippet): Promise<SyncResult | null> => {
      // If offline, queue the snippet
      if (!isOnline) {
        if (!syncQueueRef.current.find((s) => s.id === snippet.id)) {
          syncQueueRef.current.push(snippet);
        }
        setPendingSyncs((prev) => prev + 1);
        return null;
      }

      try {
        syncInProgressRef.current = true;
        setSyncStatus("syncing");

        const result = await snippetApi.sync(snippet.id, {
          code: snippet.code,
          title: snippet.title,
          description: snippet.description,
          clientVersion: (snippet as any).clientVersion || 1,
          lastModifiedAt: new Date(snippet.updatedAt),
        });

        if ((result as any).status === "conflict") {
          setSyncStatus("conflict");
          setConflict((result as any).conflict);
          toast.warning("Sync conflict detected. Please resolve it.");
          return result as SyncResult;
        }

        setSyncStatus("synced");
        setLastSyncedAt(new Date());
        return result as SyncResult;
      } catch (error) {
        console.error("Sync error:", error);
        toast.error("Failed to sync snippet");
        setSyncStatus("offline");
        return null;
      } finally {
        syncInProgressRef.current = false;
      }
    },
    [isOnline],
  );

  const resolveConflict = useCallback(
    async (snippetId: string, resolution: "client" | "server") => {
      try {
        setSyncStatus("syncing");
        await snippetApi.resolveConflict(snippetId, { resolution });
        setSyncStatus("synced");
        setConflict(null);
        setLastSyncedAt(new Date());
        toast.success(`Conflict resolved - kept ${resolution} version`);
      } catch (error) {
        toast.error("Failed to resolve conflict");
        setSyncStatus("conflict");
      }
    },
    [],
  );

  return {
    syncStatus,
    isOnline,
    lastSyncedAt,
    conflict,
    syncSnippet,
    resolveConflict,
    pendingSyncs,
  };
}
