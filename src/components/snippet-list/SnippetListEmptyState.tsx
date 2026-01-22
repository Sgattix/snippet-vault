import { Card, CardContent } from "@/components/ui/card";
import { Code2 } from "lucide-react";

interface SnippetListEmptyStateProps {
  hasSearchQuery: boolean;
}

export function SnippetListEmptyState({
  hasSearchQuery,
}: SnippetListEmptyStateProps) {
  return (
    <Card className="mt-3 border-dashed">
      <CardContent className="p-12 w-full h-[calc(100vh-335px)] flex items-center justify-center">
        <div className="text-center text-muted-foreground animate-in fade-in duration-500">
          <Code2 className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium mb-2">No snippets found</p>
          {hasSearchQuery && (
            <p className="text-sm">Try adjusting your search or filters</p>
          )}
          {!hasSearchQuery && (
            <p className="text-sm">Create your first snippet to get started</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
