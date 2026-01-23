"use client";

import { cn } from "@/lib/utils";
import { SnippetListItem } from "./SnippetListItem";
import { Snippet } from "@/types/snippet";

interface SnippetListContentProps {
  snippets: Snippet[];
  selectedId: string | null;
  viewMode: "list" | "grid";
  onSelect: (id: string) => void;
}

export function SnippetListContent({
  snippets,
  selectedId,
  viewMode,
  onSelect,
}: SnippetListContentProps) {
  return (
    <div
      className={cn(
        "max-h-[calc(100vh-280px)] overflow-y-auto pr-2",
        viewMode === "grid" ? "grid grid-cols-2 gap-3" : "space-y-3"
      )}
    >
      {snippets.map((snippet) => (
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
          folder={snippet.folder}
          onClick={() => onSelect(snippet.id)}
          onDelete={() => {}}
          onToggleFavorite={() => {}}
          onMoveSuccess={() => {}}
        />
      ))}
    </div>
  );
}
