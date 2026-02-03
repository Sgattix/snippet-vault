import { cn } from "@/lib/utils";
import { FolderTree } from "@/components/navigation/FolderTree";
import { FolderBreadcrumb } from "@/components/navigation/FolderBreadcrumb";
import SnippetList from "@/components/snippet-list/SnippetList";
import SnippetPagination from "@/components/snippet-list/SnippetPagination";
import { useFolderContext } from "@/context/FolderContext";
import { useSnippetsContext } from "@/context/SnippetsContext";

interface SidebarPanelProps {
  isSidebarOpen: boolean;
  selectedId: string | null;
  onSelectSnippet: (id: string) => void;
  onRefreshFolders: () => Promise<void>;
}

export function SidebarPanel({
  isSidebarOpen,
  selectedId,
  onSelectSnippet,
  onRefreshFolders,
}: SidebarPanelProps) {
  const { selectedFolder, setSelectedFolder } = useFolderContext();
  const { currentPage, totalPages, setPage } = useSnippetsContext();

  return (
    <div
      className={cn(
        "lg:col-span-4 xl:col-span-3 border-r border-neutral-200 dark:border-neutral-800 transition-all duration-300",
        isSidebarOpen ? "block" : "hidden lg:block",
      )}
    >
      <div className="p-4 md:p-6 h-full overflow-y-auto flex flex-col gap-6">
        <FolderTree onRefresh={onRefreshFolders} className="border-b pb-4" />

        {/* Breadcrumb */}
        <FolderBreadcrumb
          path={selectedFolder}
          onNavigate={setSelectedFolder}
          className="mb-2"
        />

        {/* Snippet List */}
        <SnippetList selectedId={selectedId} onSelect={onSelectSnippet} />
        <SnippetPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
