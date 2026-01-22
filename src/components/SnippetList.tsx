"use client";

import { useSnippetsContext } from "@/context/SnippetsContext";
import { cn } from "@/lib/utils";
import { SnippetListSkeleton } from "./SkeletonLoader";
import { SnippetListHeader } from "./snippet-list/SnippetListHeader";
import { SnippetListItem } from "./snippet-list/SnippetListItem";
import { SnippetListEmptyState } from "./snippet-list/SnippetListEmptyState";

interface SnippetListProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  viewMode: "list" | "grid";
  onViewModeChange: (mode: "list" | "grid") => void;
}

export default function SnippetList({
  selectedId,
  onSelect,
  viewMode,
  onViewModeChange,
}: SnippetListProps) {
  const { isLoading, filteredSnippets, searchQuery } = useSnippetsContext();

  if (isLoading) {
    return (
      <div>
        <SnippetListHeader
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
        />
        <SnippetListSkeleton />
      </div>
    );
  }

  if (filteredSnippets?.length === 0) {
    return (
      <>
        <SnippetListHeader
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
        />
        <SnippetListEmptyState hasSearchQuery={!!searchQuery} />
      </>
    );
  }

  return (
    <div>
      <SnippetListHeader
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
      />
      <div
        className={cn(
          "max-h-[calc(100vh-280px)] overflow-y-auto pr-2",
          viewMode === "grid" ? "grid grid-cols-2 gap-3" : "space-y-3",
        )}
      >
        {filteredSnippets?.map((snippet) => (
          <SnippetListItem
            key={snippet.id}
            id={snippet.id}
            title={snippet.title}
            description={snippet.description}
            language={snippet.language}
            category={snippet.category}
            tags={snippet.tags}
            isFavorite={snippet.isFavorite}
            isSelected={selectedId === snippet.id}
            onClick={() => onSelect(snippet.id)}
          />
        ))}
      </div>
    </div>
  );
}
