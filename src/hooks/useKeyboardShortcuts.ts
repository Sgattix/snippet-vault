import { useEffect } from "react";

interface UseKeyboardShortcutsProps {
  onNewSnippet: () => void;
  onEscape: () => void;
  onNavigateDown: () => void;
  onNavigateUp: () => void;
  isFormOpen: boolean;
  hasSnippets: boolean;
}

export function useKeyboardShortcuts({
  onNewSnippet,
  onEscape,
  onNavigateDown,
  onNavigateUp,
  isFormOpen,
  hasSnippets,
}: UseKeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA";

      // Ctrl+K for search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const searchInput = document.querySelector(
          'input[type="text"]',
        ) as HTMLInputElement;
        searchInput?.focus();
        searchInput?.select();
        return;
      }

      // Escape in input fields to blur
      if (isInput) {
        if (e.key === "Escape") {
          (target as HTMLInputElement).blur();
        }
        return;
      }

      // Ctrl+N or Ctrl+Shift+N or Ctrl+Alt+N for new snippet
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        onNewSnippet();
        return;
      }

      // Escape to close
      if (e.key === "Escape") {
        onEscape();
        return;
      }

      // Arrow navigation
      if (!isFormOpen && hasSnippets) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          onNavigateDown();
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          onNavigateUp();
          return;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isFormOpen,
    hasSnippets,
    onNewSnippet,
    onEscape,
    onNavigateDown,
    onNavigateUp,
  ]);
}
