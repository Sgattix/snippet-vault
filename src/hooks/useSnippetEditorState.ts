import { useState, useCallback } from "react";
import { useSnippetActions } from "./useSnippetActions";
import { toast } from "sonner";

export function useSnippetEditorState(initialCode: string = "") {
  const [isEditingInPlace, setIsEditingInPlace] = useState(false);
  const [editedCode, setEditedCode] = useState(initialCode);
  const { handleUpdateCode } = useSnippetActions();

  const startEdit = useCallback((code: string) => {
    setEditedCode(code);
    setIsEditingInPlace(true);
  }, []);

  const saveEdit = useCallback(
    async (snippetId: string) => {
      const success = await handleUpdateCode(snippetId, editedCode);
      if (success) {
        setIsEditingInPlace(false);
      }
      return success;
    },
    [editedCode, handleUpdateCode],
  );

  const cancelEdit = useCallback(() => {
    setIsEditingInPlace(false);
  }, []);

  return {
    isEditingInPlace,
    editedCode,
    setEditedCode,
    startEdit,
    saveEdit,
    cancelEdit,
  };
}
