import SnippetSort from "../SnippetSort";
import { Button } from "@/components/ui/button";
import { List, Grid3x3 } from "lucide-react";

interface SnippetListHeaderProps {
  viewMode: "list" | "grid";
  onViewModeChange: (mode: "list" | "grid") => void;
}

export function SnippetListHeader({
  viewMode,
  onViewModeChange,
}: SnippetListHeaderProps) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <SnippetSort />
      <div className="flex gap-1">
        <Button
          variant={viewMode === "list" ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          onClick={() => onViewModeChange("list")}
          title="List view"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          variant={viewMode === "grid" ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          onClick={() => onViewModeChange("grid")}
          title="Grid view"
        >
          <Grid3x3 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
