import { useSnippetsContext } from "@/context/SnippetsContext";
import { useUIState } from "@/context/UIStateContext";
import { useCallback } from "react";

export function useSnippetKeyboardNavigation() {
  const { filteredSnippets } = useSnippetsContext();
  const { isFormOpen, openForm, closeForm } = useUIState();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // These will be handled by useKeyboardShortcuts hook
      // This is for future extensibility of keyboard handling
    },
    [isFormOpen, openForm, closeForm, filteredSnippets],
  );

  return { handleKeyDown };
}
