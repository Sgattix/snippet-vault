import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Snippet } from "@/types/snippet";

interface MigrationPreviewProps {
  snippets: Snippet[];
}

export function MigrationPreview({ snippets }: MigrationPreviewProps) {
  if (snippets.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold">Anteprima Snippet Locali</h4>
      <ScrollArea className="h-32 rounded border">
        <div className="p-3 space-y-2">
          {snippets.slice(0, 10).map((snippet) => (
            <div
              key={snippet.id}
              className="text-xs flex items-center justify-between"
            >
              <span className="truncate flex-1">{snippet.title}</span>
              <Badge variant="outline" className="ml-2 text-xs">
                {snippet.language}
              </Badge>
            </div>
          ))}
          {snippets.length > 10 && (
            <div className="text-xs text-muted-foreground">
              ...e altri {snippets.length - 10} snippet
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
