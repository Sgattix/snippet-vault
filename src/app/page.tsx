"use client";

import { useRef, useCallback } from "react";
import SnippetForm from "@/components/snippet-form/SnippetForm";
import { useSnippetsContext } from "@/context/SnippetsContext";
import { useFolderContext } from "@/context/FolderContext";
import { useUIState } from "@/context/UIStateContext";
import Shortcuts from "@/components/Shortcuts";
import Header from "@/components/navigation/Header";
import { useSession } from "next-auth/react";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { MoveToFolderDialog } from "@/components/dialogs/MoveToFolderDialog";
import { useSnippetSelection } from "@/hooks/useSnippetSelection";
import { useResponsiveSidebar } from "@/hooks/useResponsiveSidebar";
import { useImportExportFile } from "@/hooks/useImportExportFile";
import { HeaderActions } from "@/components/features/HeaderActions";
import { ActionsBar } from "@/components/features/ActionsBar";
import { SidebarPanel } from "@/components/navigation/SidebarPanel";
import { MainContent } from "@/components/dialogs/MainContent";
import { BottomNavigation } from "@/components/navigation/BottomNavigation";
import { TabContent } from "@/components/TabContent";
import { MobileSettings } from "@/components/MobileSettings";
import { ExtensionPromoBanner } from "@/components/ExtensionPromoBanner";
import { cn } from "@/lib/utils";

function HomeContent() {
  const { data: session, status: sessionStatus } = useSession();
  const { filteredSnippets, importSnippets, syncStatus, syncWithCloud } =
    useSnippetsContext();
  const { selectedFolder, refreshFolders } = useFolderContext();
  const {
    isSidebarOpen,
    setIsSidebarOpen,
    isFormOpen,
    formAction,
    openForm,
    closeForm,
    isMoveDialogOpen,
    setIsMoveDialogOpen,
    activeMobileTab,
  } = useUIState();

  const { fileInputRef, handleFileSelect } = useImportExportFile();
  const { selectedId, selectSnippet, navigateDown, navigateUp } =
    useSnippetSelection(filteredSnippets);

  useResponsiveSidebar(selectedId, () => setIsSidebarOpen(false));

  const handleKeyboardShortcuts = useCallback(
    (type: string) => {
      switch (type) {
        case "new":
          openForm("new");
          break;
        case "escape":
          if (isFormOpen) {
            closeForm();
          } else {
            selectSnippet("");
          }
          break;
        case "down":
          navigateDown();
          break;
        case "up":
          navigateUp();
          break;
      }
    },
    [isFormOpen, openForm, closeForm, selectSnippet, navigateDown, navigateUp],
  );

  useKeyboardShortcuts({
    onNewSnippet: () => handleKeyboardShortcuts("new"),
    onEscape: () => handleKeyboardShortcuts("escape"),
    onNavigateDown: () => handleKeyboardShortcuts("down"),
    onNavigateUp: () => handleKeyboardShortcuts("up"),
    isFormOpen,
    hasSnippets: filteredSnippets.length > 0,
  });

  const isAuthenticated =
    !!session && sessionStatus === "authenticated" && !!session.accessToken;

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 dark:text-white transition-all duration-500">
      {/* Desktop Layout */}
      <div className="hidden md:block container mx-auto md:p-10">
        <div className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-neutral-800/50 overflow-hidden">
          {/* Header */}
          <Header>
            <HeaderActions
              session={session}
              isAuthenticated={isAuthenticated}
              syncStatus={syncStatus}
              onSync={syncWithCloud}
              onImportComplete={() => selectSnippet("")}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />
          </Header>

          {/* Extension Promo Banner */}
          <div className="px-6 pt-6">
            <ExtensionPromoBanner />
          </div>

          {/* Actions Bar */}
          <ActionsBar
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            onNewSnippet={() => openForm("new")}
          />

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-[calc(100vh-400px)]">
            {/* Sidebar Panel */}
            <SidebarPanel
              isSidebarOpen={isSidebarOpen}
              selectedId={selectedId}
              onSelectSnippet={selectSnippet}
              onRefreshFolders={syncWithCloud}
            />

            {/* Main Editor */}
            <MainContent
              snippetId={selectedId}
              onEditSnippet={() => openForm("edit")}
            />
          </div>

          <Shortcuts />
        </div>
      </div>

      {/* Mobile Layout with Bottom Navigation */}
      <div className="md:hidden flex flex-col h-screen">
        {/* Mobile Header - Compact */}
        <div className="border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-blue-600">SnippetVault</h1>
            <HeaderActions
              session={session}
              isAuthenticated={isAuthenticated}
              syncStatus={syncStatus}
              onSync={syncWithCloud}
              onImportComplete={() => selectSnippet("")}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <TabContent tabId="snippets" className="h-full">
            <div className="p-4 lg:pb-24">
              <SidebarPanel
                isSidebarOpen={true}
                selectedId={selectedId}
                onSelectSnippet={selectSnippet}
                onRefreshFolders={syncWithCloud}
              />
            </div>
          </TabContent>

          <TabContent tabId="editor" className="h-full">
            <div className="p-4 pb-24">
              <MainContent
                snippetId={selectedId}
                onEditSnippet={() => openForm("edit")}
              />
            </div>
          </TabContent>

          {/* Settings Tab */}
          <TabContent tabId="settings" className="h-full">
            <MobileSettings />
          </TabContent>
        </div>

        {/* Bottom Navigation */}
        <BottomNavigation
          onNewSnippet={() => openForm("new")}
          onImportExport={() => fileInputRef.current?.click()}
        />
      </div>

      {/* Modals */}
      <SnippetForm
        isOpen={isFormOpen}
        onClose={closeForm}
        snippetId={selectedId}
        onSnippetSaved={(snippetId) => {
          selectSnippet(snippetId);
        }}
        defaultFolder={selectedFolder}
      />

      <MoveToFolderDialog
        open={isMoveDialogOpen}
        onOpenChange={setIsMoveDialogOpen}
        snippetId={selectedId || ""}
        currentFolder={selectedFolder}
        onSuccess={() => {
          setIsMoveDialogOpen(false);
        }}
      />
    </main>
  );
}

export default function Home() {
  return <HomeContent />;
}
