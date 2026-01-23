import { useEffect, useCallback } from "react";

export function useResponsiveSidebar(
  selectedSnippetId: string | null,
  onSidebarClose?: () => void,
) {
  useEffect(() => {
    // Auto-close sidebar on mobile after selection
    if (selectedSnippetId && window.innerWidth < 1024) {
      onSidebarClose?.();
    }
  }, [selectedSnippetId, onSidebarClose]);
}

export function useResponsiveSelection(
  onSelect: (id: string) => void,
  onSidebarClose?: () => void,
) {
  return useCallback(
    (id: string) => {
      onSelect(id);
      if (window.innerWidth < 1024) {
        onSidebarClose?.();
      }
    },
    [onSelect, onSidebarClose],
  );
}
