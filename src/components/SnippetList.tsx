"use client";

import { useSnippetsContext } from "@/context/SnippetsContext";
import { useUIState } from "@/context/UIStateContext";
import { SnippetListSkeleton } from "./SkeletonLoader";
import { SnippetListHeader } from "./snippet-list/SnippetListHeader";
import { SnippetListEmptyState } from "./snippet-list/SnippetListEmptyState";
import { SnippetListContent } from "./snippet-list/SnippetListContent";
import { useFilteredSnippetsList } from "@/hooks/useFilteredSnippetsList";
import { useResponsiveSelection } from "@/hooks/useResponsiveSidebar";

interface SnippetListProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function SnippetList({
  selectedId,
  onSelect,
}: SnippetListProps) {
  const { isLoading, searchQuery } = useSnippetsContext();
  const { viewMode, setViewMode, setIsSidebarOpen } = useUIState();
  const folderFilteredSnippets = useFilteredSnippetsList();
  
  const handleSelectWithResponsive = useResponsiveSelection(
    onSelect,
    () => setIsSidebarOpen(false)
  );

  if (isLoading) {
    return (
      <div>
        <SnippetListHeader
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
        <SnippetListSkeleton />
      </div>
    );
  }

  if (folderFilteredSnippets?.length === 0) {
    return (
      <>
        <SnippetListHeader
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
        <SnippetListEmptyState hasSearchQuery={!!searchQuery} />
      </>
    );
  }

  return (
    <div>
      <SnippetListHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      <SnippetListContent
        snippets={folderFilteredSnippets}
        selectedId={selectedId}
        viewMode={viewMode}
        onSelect={handleSelectWithResponsive}
      />
    </div>
  );
}
