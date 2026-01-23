import { Plus, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/SearchBar";

interface ActionsBarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onNewSnippet: () => void;
}

export function ActionsBar({
  isSidebarOpen,
  onToggleSidebar,
  onNewSnippet,
}: ActionsBarProps) {
  return (
    <div className="p-4 md:p-6 border-b border-neutral-200 dark:border-neutral-800">
      <div className="flex flex-col gap-3 md:gap-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <Button
            variant="outline"
            size="icon"
            onClick={onToggleSidebar}
            className="md:hidden shrink-0"
            title="Toggle sidebar"
          >
            {isSidebarOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </Button>
          <div className="flex-1 w-full sm:w-auto">
            <SearchBar />
          </div>
          <Button
            onClick={onNewSnippet}
            className="gap-2 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 w-full sm:w-auto"
            title="Ctrl+Alt+N"
          >
            <Plus className="w-4 h-4" />
            <span>New</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
