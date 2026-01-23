import { useCallback, useRef } from "react";
import { useSnippetsContext } from "@/context/SnippetsContext";

export function useImportExportFile() {
  const { importSnippets } = useSnippetsContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        importSnippets(file);
        e.target.value = "";
      }
    },
    [importSnippets],
  );

  return {
    fileInputRef,
    openFileDialog,
    handleFileSelect,
  };
}
