import { useState, useCallback, useEffect } from "react";
import { Snippet } from "@/types/snippet";

export function useSnippetSelection(snippets: Snippet[]) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectSnippet = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedId(null);
  }, []);

  const navigateDown = useCallback(() => {
    if (snippets.length === 0) return;
    setSelectedId((currentId) => {
      const currentIndex = snippets.findIndex((s) => s.id === currentId);
      const nextIndex =
        currentIndex < snippets.length - 1 ? currentIndex + 1 : 0;
      return snippets[nextIndex].id;
    });
  }, [snippets]);

  const navigateUp = useCallback(() => {
    if (snippets.length === 0) return;
    setSelectedId((currentId) => {
      const currentIndex = snippets.findIndex((s) => s.id === currentId);
      const prevIndex =
        currentIndex > 0 ? currentIndex - 1 : snippets.length - 1;
      return snippets[prevIndex].id;
    });
  }, [snippets]);

  return {
    selectedId,
    selectSnippet,
    clearSelection,
    navigateDown,
    navigateUp,
  };
}
