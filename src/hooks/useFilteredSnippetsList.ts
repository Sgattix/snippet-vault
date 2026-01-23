import { useMemo } from "react";
import { useSnippetsContext } from "@/context/SnippetsContext";
import { useFolderContext } from "@/context/FolderContext";

export function useFilteredSnippetsList() {
  const { filteredSnippets } = useSnippetsContext();
  const { selectedFolder } = useFolderContext();

  const folderFilteredSnippets = useMemo(
    () =>
      selectedFolder
        ? filteredSnippets.filter(
            (snippet) => (snippet.folder || "Uncategorized") === selectedFolder,
          )
        : filteredSnippets,
    [filteredSnippets, selectedFolder],
  );

  return folderFilteredSnippets;
}
