import { useRef } from "react";
import { useImportExport } from "@/hooks/useImportExport";
import { Button } from "@/components/ui/button";
import { Download, Upload, Loader2, Menu } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ImportExportMenuProps {
  onImportComplete?: () => void;
  variant?: "compact" | "expanded";
}

export function ImportExportMenu({ 
  onImportComplete,
  variant = "expanded" 
}: ImportExportMenuProps) {
  const { isExporting, isImporting, exportSnippets, importSnippets } =
    useImportExport();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isLoading = isExporting || isImporting;

  const handleExport = async (format: "json" | "markdown") => {
    await exportSnippets({ format });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const result = await importSnippets(file, true);
      if (result) {
        onImportComplete?.();
      }
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (variant === "compact") {
    return (
      <>
        <div className="lg:flex hidden gap-1 md:gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleExport("json")}
                disabled={isLoading}
                title="Export as JSON"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Export as JSON</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={handleImportClick}
                disabled={isLoading}
                title="Import snippets"
              >
                {isImporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Import snippets</TooltipContent>
          </Tooltip>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
        />
      </>
    );
  }

  // Expanded dropdown menu variant
  return (
    <>
      <div className="relative inline-block group">
        <Button 
          variant="outline" 
          size="sm"
          className={cn(
            "gap-2 md:gap-3",
            isLoading && "opacity-60"
          )}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Menu className="w-4 h-4" />
          )}
          <span className="hidden sm:inline text-sm">Import/Export</span>
        </Button>

        {/* Dropdown Menu */}
        <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-neutral-800 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
          <button
            onClick={() => handleExport("json")}
            disabled={isLoading}
            className="w-full text-left px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-700 first:rounded-t-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export as JSON</span>
          </button>
          <button
            onClick={() => handleExport("markdown")}
            disabled={isLoading}
            className="w-full text-left px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export as Markdown</span>
          </button>
          <button
            onClick={handleImportClick}
            disabled={isLoading}
            className="w-full text-left px-4 py-2.5 hover:bg-neutral-100 dark:hover:bg-neutral-700 last:rounded-b-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Import Snippets</span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />
    </>
  );
}
