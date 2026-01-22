import { useCallback, useState } from "react";
import { snippetApi } from "@/services/api";
import { Snippet, CreateSnippetInput } from "@/types/snippet";
import { toast } from "sonner";

interface ExportOptions {
  snippetIds?: string[];
  format?: "json" | "markdown";
}

interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

interface UseImportExportReturn {
  isExporting: boolean;
  isImporting: boolean;
  exportSnippets: (options?: ExportOptions) => Promise<void>;
  importSnippets: (
    file: File,
    mergeDuplicates?: boolean,
  ) => Promise<ImportResult | null>;
}

export function useImportExport(): UseImportExportReturn {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const exportSnippets = useCallback(async (options?: ExportOptions) => {
    try {
      setIsExporting(true);

      const format = options?.format || "json";
      const result = await snippetApi.export(options?.snippetIds, format);

      if (format === "markdown") {
        // result is already a markdown string
        const blob = new Blob([result as string], {
          type: "text/markdown",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `snippetvault-export-${new Date().toISOString().split("T")[0]}.md`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const jsonString = JSON.stringify(result, null, 2);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `snippetvault-export-${new Date().toISOString().split("T")[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }

      toast.success("Snippets exported successfully");
    } catch (error) {
      toast.error("Failed to export snippets");
    } finally {
      setIsExporting(false);
    }
  }, []);

  const importSnippets = useCallback(
    async (
      file: File,
      mergeDuplicates: boolean = false,
    ): Promise<ImportResult | null> => {
      try {
        setIsImporting(true);

        const fileContent = await file.text();
        const data = JSON.parse(fileContent);

        let snippetsToImport: CreateSnippetInput[] = [];

        // Handle both formats
        if (Array.isArray(data)) {
          snippetsToImport = data;
        } else if (data.snippets && Array.isArray(data.snippets)) {
          snippetsToImport = data.snippets;
        } else {
          toast.error("Invalid file format");
          return null;
        }

        const result = await snippetApi.import(
          snippetsToImport,
          mergeDuplicates,
        ) as { results: ImportResult };

        if (result.results.imported > 0) {
          toast.success(`Imported ${result.results.imported} snippet(s)`);
        }

        if (result.results.skipped > 0) {
          toast.info(`${result.results.skipped} snippet(s) skipped`);
        }

        if (result.results.errors.length > 0) {
          toast.error(`${result.results.errors.length} error(s) during import`);
          console.error("Import errors:", result.results.errors);
        }

        return result.results;
      } catch (error) {
        toast.error("Failed to import snippets");
        return null;
      } finally {
        setIsImporting(false);
      }
    },
    [],
  );

  return {
    isExporting,
    isImporting,
    exportSnippets,
    importSnippets,
  };
}
