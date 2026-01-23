import { useSnippetsContext } from "@/context/SnippetsContext";
import { useCallback } from "react";
import { toast } from "sonner";

export function useSnippetActions() {
  const { updateSnippet, deleteSnippet, getSnippetById } = useSnippetsContext();

  const handleToggleFavorite = useCallback(
    async (snippetId: string) => {
      const snippet = getSnippetById(snippetId);
      if (snippet) {
        await updateSnippet(snippetId, { isFavorite: !snippet.isFavorite });
      }
    },
    [updateSnippet, getSnippetById],
  );

  const handleCopy = useCallback(async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Code copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy:", err);
      toast.error("Failed to copy code");
    }
  }, []);

  const handleDelete = useCallback(
    async (snippetId: string, title: string) => {
      if (confirm(`Delete "${title}"?`)) {
        await deleteSnippet(snippetId);
      }
    },
    [deleteSnippet],
  );

  const handleUpdateCode = useCallback(
    async (snippetId: string, code: string) => {
      if (!code.trim()) {
        toast.error("Code cannot be empty");
        return false;
      }
      await updateSnippet(snippetId, { code: code.trim() });
      toast.success("Snippet updated!");
      return true;
    },
    [updateSnippet],
  );

  return {
    handleToggleFavorite,
    handleCopy,
    handleDelete,
    handleUpdateCode,
  };
}
