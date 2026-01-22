"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { SyncStatus } from "@/hooks/useHybridStorage";
import {
  IconCloud,
  IconCloudCheck,
  IconCloudOff,
  IconRefresh,
  IconAlertCircle,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SyncStatusIndicatorProps {
  status: SyncStatus;
  onSync?: () => void;
  className?: string;
}

export function SyncStatusIndicator({
  status,
  onSync,
  className,
}: SyncStatusIndicatorProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getStatusConfig = () => {
    switch (status) {
      case "idle":
        return {
          icon: IconCloud,
          label: "Ready to sync",
          color: "text-muted-foreground",
          animate: false,
        };
      case "syncing":
        return {
          icon: IconRefresh,
          label: "Syncing...",
          color: "text-blue-500",
          animate: true,
        };
      case "synced":
        return {
          icon: IconCloudCheck,
          label: "Synced",
          color: "text-green-500",
          animate: false,
        };
      case "offline":
        return {
          icon: IconCloudOff,
          label: "Offline mode",
          color: "text-orange-500",
          animate: false,
        };
      case "error":
        return {
          icon: IconAlertCircle,
          label: "Sync error",
          color: "text-red-500",
          animate: false,
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex items-center gap-2 text-sm transition-all",
        className,
        onSync && "cursor-pointer hover:opacity-80",
      )}
      onClick={onSync}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Icon
        className={cn(
          "h-4 w-4",
          config.color,
          config.animate && "animate-spin",
        )}
      />
      {isHovered && <span className="text-xs font-medium">{config.label}</span>}
    </div>
  );
}

interface SyncStatusBadgeProps {
  status: SyncStatus;
  offlineQueueCount?: number;
  onSync?: () => void;
}

export function SyncStatusBadge({
  status,
  offlineQueueCount = 0,
  onSync,
}: SyncStatusBadgeProps) {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const isAuthenticated =
    !!session && sessionStatus === "authenticated" && !!session.accessToken;

  const handleSync = () => {
    if (!isAuthenticated) {
      toast.error("You must be logged in to sync with the cloud", {
        action: {
          label: "Login",
          onClick: () => router.push("/auth/login"),
        },
      });
      return;
    }
    onSync?.();
  };

  const getStatusConfig = () => {
    switch (status) {
      case "idle":
        return {
          icon: IconCloud,
          label: "Cloud",
          variant: "secondary" as const,
        };
      case "syncing":
        return {
          icon: IconRefresh,
          label: "Synchronizing...",
          variant: "default" as const,
        };
      case "synced":
        return {
          icon: IconCloudCheck,
          label: "Synced",
          variant: "success" as const,
        };
      case "offline":
        return {
          icon: IconCloudOff,
          label:
            offlineQueueCount > 0
              ? `Offline (${offlineQueueCount} in attesa)`
              : "Unsaved Changes",
          variant: "warning" as const,
        };
      case "error":
        return {
          icon: IconAlertCircle,
          label: "Sync Error",
          variant: "destructive" as const,
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <button
      onClick={handleSync}
      disabled={status === "syncing"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all",
        "hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed",
        config.variant === "default" && "bg-primary text-primary-foreground",
        config.variant === "secondary" &&
          "bg-secondary text-secondary-foreground",
        config.variant === "success" &&
          "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-100",
        config.variant === "warning" &&
          "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-100",
        config.variant === "destructive" &&
          "bg-destructive text-destructive-foreground",
      )}
    >
      <Icon className={cn("h-3 w-3", status === "syncing" && "animate-spin")} />
      {config.label}
    </button>
  );
}
