"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, Download, Upload, Menu, X, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/SearchBar";
import SnippetList from "@/components/SnippetList";
import SnippetEditor from "@/components/SnippetEditor";
import SnippetForm from "@/components/SnippetForm";
import SnippetPagination from "@/components/SnippetPagination";
import { useSnippetsContext } from "@/context/SnippetsContext";
import { cn } from "@/lib/utils";
import Shortcuts from "@/components/Shortcuts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Header from "@/components/Header";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { SyncStatusBadge } from "@/components/SyncStatusIndicator";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function Home() {
  const { data: session, status: sessionStatus } = useSession();
  const {
    filteredSnippets,
    exportSnippets,
    importSnippets,
    syncStatus,
    syncWithCloud,
    currentPage,
    totalPages,
    setPage,
  } = useSnippetsContext();
  const [selectedSnippetId, setSelectedSnippetId] = useState<string | null>(
    null,
  );
  const [isFormOpen, setIsFormOpen] = useState({ state: false, action: "" });
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNavigateDown = () => {
    if (filteredSnippets.length === 0) return;
    const currentIndex = filteredSnippets.findIndex(
      (s) => s.id === selectedSnippetId,
    );
    const nextIndex =
      currentIndex < filteredSnippets.length - 1 ? currentIndex + 1 : 0;
    setSelectedSnippetId(filteredSnippets[nextIndex].id);
  };

  const handleNavigateUp = () => {
    if (filteredSnippets.length === 0) return;
    const currentIndex = filteredSnippets.findIndex(
      (s) => s.id === selectedSnippetId,
    );
    const prevIndex =
      currentIndex > 0 ? currentIndex - 1 : filteredSnippets.length - 1;
    setSelectedSnippetId(filteredSnippets[prevIndex].id);
  };

  const handleEscape = () => {
    if (isFormOpen.state) {
      setIsFormOpen({ state: false, action: "" });
    } else {
      setSelectedSnippetId(null);
    }
  };

  useKeyboardShortcuts({
    onNewSnippet: () => setIsFormOpen({ state: true, action: "new" }),
    onEscape: handleEscape,
    onNavigateDown: handleNavigateDown,
    onNavigateUp: handleNavigateUp,
    isFormOpen: isFormOpen.state,
    hasSnippets: filteredSnippets.length > 0,
  });

  useEffect(() => {
    // Auto-close sidebar on mobile after selection
    if (selectedSnippetId && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [selectedSnippetId]);

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importSnippets(file);
      e.target.value = ""; // Reset input
    }
  };

    const isAuthenticated =
    !!session && sessionStatus === "authenticated" && !!session.accessToken;

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 dark:text-white transition-all duration-500">
      <div className="container mx-auto p-4 md:p-10">
        <div className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-neutral-800/50 overflow-hidden">
          {/* Header */}
          <Header>
            <SyncStatusBadge status={syncStatus} onSync={syncWithCloud} />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={handleImport}>
                  <Upload className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Import snippets (JSON)</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={exportSnippets}
                  title="Export all snippets"
                  className="hover:bg-indigo-50 dark:hover:bg-indigo-950"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Export snippets (JSON)</p>
              </TooltipContent>
            </Tooltip>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            {!isAuthenticated && (
              <Link
                href="/auth/login"
                className="border border-neutral-300 py-2 px-4 rounded-lg"
              >
                Login
              </Link>
            )}
            {isAuthenticated && (
              <Popover>
                <PopoverTrigger className="flex items-center gap-2 border border-neutral-300 py-2 px-4 rounded-lg">
                  <UserIcon />
                  {session.accessToken && session.user ? session.user.name : ""}
                </PopoverTrigger>
                <PopoverContent align="end" className="dark:bg-neutral-800 bg-neutral-100 border-0 shadow-lg rounded-lg">
                  <div className="flex flex-col gap-2 items-end text-white">
                    <span className="text-sm font-medium">
                      {session.accessToken && session.user ? session.user.email : ""}
                    </span>
                    <Link href="/settings" className="text-sm text-blue-600 hover:underline">
                      Settings
                    </Link>
                    <Link
                      href="/auth/logout"
                      className="text-sm text-red-600 hover:underline"
                    >
                      Logout
                    </Link>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </Header>
          {/* Actions Bar */}
          <div className="p-4 md:p-6 border-b border-neutral-200 dark:border-neutral-800">
            <div className="flex flex-col gap-4">
              <div className="flex gap-4 items-start">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="md:hidden shrink-0"
                  title="Toggle sidebar"
                >
                  {isSidebarOpen ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Menu className="h-4 w-4" />
                  )}
                </Button>
                <div className="flex-1">
                  <SearchBar />
                </div>
                <Button
                  onClick={() => setIsFormOpen({ state: true, action: "new" })}
                  className="gap-2 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shrink-0"
                  title="Ctrl+Alt+N"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* Sidebar - Snippet List */}
            <div
              className={cn(
                "lg:col-span-4 xl:col-span-3 border-r border-neutral-200 dark:border-neutral-800 transition-all duration-300",
                isSidebarOpen ? "block" : "hidden lg:block",
              )}
            >
              <div className="p-4 md:p-6 max-h-[calc(100vh-350px)] lg:max-h-[calc(100vh-280px)] overflow-hidden flex flex-col">
                <SnippetList
                  selectedId={selectedSnippetId}
                  onSelect={(id) => {
                    setSelectedSnippetId(id);
                    // Auto-close sidebar on mobile after selection
                    if (window.innerWidth < 1024) {
                      setIsSidebarOpen(false);
                    }
                  }}
                  viewMode={viewMode}
                  onViewModeChange={setViewMode}
                />
                <SnippetPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            </div>

            {/* Main Area - Editor */}
            <div className="lg:col-span-8 xl:col-span-9">
              <div className="p-4 md:p-6">
                <SnippetEditor
                  snippetId={selectedSnippetId}
                  onEdit={() => setIsFormOpen({ state: true, action: "edit" })}
                />
              </div>
            </div>
          </div>

          <Shortcuts />
        </div>
      </div>

      <SnippetForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen({ state: false, action: "" })}
        snippetId={selectedSnippetId}
        onSnippetSaved={(snippetId) => {
          setSelectedSnippetId(snippetId);
        }}
      />
    </main>
  );
}
