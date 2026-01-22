import { CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface SnippetEditorHeaderProps {
  title: string;
  description: string;
  language: string;
  category: string;
  tags: (string | { name: string })[];
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function SnippetEditorHeader({
  title,
  description,
  language,
  category,
  tags,
  isFavorite,
  onToggleFavorite,
}: SnippetEditorHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <CardTitle className="truncate">{title}</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:scale-110 transition-transform"
            onClick={onToggleFavorite}
          >
            <Star
              className={cn(
                "w-4 h-4 transition-all",
                isFavorite && "fill-yellow-400 text-yellow-400 scale-110",
              )}
            />
          </Button>
        </div>
        <CardDescription className="line-clamp-2">
          {description}
        </CardDescription>
        <div className="flex gap-2 mt-3 flex-wrap">
          <Badge className="bg-linear-to-r from-blue-500 to-indigo-500">
            {language}
          </Badge>
          <Badge variant="outline">{category}</Badge>
          {tags
            .map((tag) => (typeof tag === "string" ? tag : tag?.name || ""))
            .filter(Boolean)
            .map((tagName) => (
              <Badge key={tagName} variant="secondary">
                {tagName}
              </Badge>
            ))}
        </div>
      </div>
    </div>
  );
}
