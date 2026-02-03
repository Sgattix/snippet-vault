import Link from "next/link";
import { Button } from "@/components/ui/button";
import { KeyboardShortcutsDialog } from "@/components/dialogs/KeyboardShortcutsDialog";
import { SyncStatusBadge } from "@/components/SyncStatusIndicator";
import { ImportExportMenu } from "@/components/features/ImportExportMenu";
import { UserMenu } from "@/components/UserMenu";
import { Session } from "next-auth";

interface HeaderActionsProps {
  session: Session | null;
  isAuthenticated: boolean;
  syncStatus: any;
  onSync: () => Promise<void>;
  onImportComplete: () => void;
}

export function HeaderActions({
  session,
  isAuthenticated,
  syncStatus,
  onSync,
  onImportComplete,
}: HeaderActionsProps) {
  return (
    <>
      <KeyboardShortcutsDialog />
      <SyncStatusBadge status={syncStatus} onSync={onSync} />
      <ImportExportMenu variant="compact" onImportComplete={onImportComplete} />
      {!isAuthenticated && (
        <Link
          href="/auth/login"
          className="border border-neutral-300 py-2 px-4 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-sm font-medium"
        >
          Login
        </Link>
      )}
      {isAuthenticated && <UserMenu session={session} />}
    </>
  );
}
