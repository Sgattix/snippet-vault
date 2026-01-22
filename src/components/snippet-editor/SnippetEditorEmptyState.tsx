import { Card, CardContent } from "@/components/ui/card";
import { Code2 } from "lucide-react";

interface SnippetEditorEmptyStateProps {
  onEdit: () => void;
}

export function SnippetEditorEmptyState({
  onEdit,
}: SnippetEditorEmptyStateProps) {
  return (
    <Card className="h-[calc(100vh-280px)] border-dashed animate-in fade-in duration-500">
      <CardContent className="flex items-center justify-center h-full">
        <div className="text-center text-muted-foreground">
          <Code2 className="w-16 h-16 mx-auto mb-4 opacity-30 animate-pulse" />
          <p className="text-lg font-medium mb-2">Select a snippet to view</p>
          <p className="text-sm mt-2">
            or{" "}
            <span
              className="underline cursor-pointer hover:text-primary transition-colors"
              onClick={onEdit}
            >
              create a new one
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
