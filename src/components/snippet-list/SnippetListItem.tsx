import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { SnippetContextMenu } from "../SnippetContextMenu";

interface SnippetListItemProps {
  id: string;
  title: string;
  description: string;
  language: string;
  category: string;
  tags: (string | { name: string })[];
  isFavorite: boolean;
  isSelected: boolean;
  folder?: string;
  onClick: () => void;
  onDelete?: () => void;
  onToggleFavorite?: () => void;
  onMoveSuccess?: () => void;
}

export function SnippetListItem({
  id,
  title,
  description,
  language,
  category,
  tags,
  isFavorite,
  isSelected,
  folder,
  onClick,
  onDelete,
  onToggleFavorite,
  onMoveSuccess,
}: SnippetListItemProps) {
  return (
    <SnippetContextMenu
      snippetId={id}
      snippetTitle={title}
      currentFolder={folder}
      isFavorite={isFavorite}
      onDelete={onDelete}
      onToggleFavorite={onToggleFavorite}
      onMoveSuccess={onMoveSuccess}
      onCopy={() => {
        navigator.clipboard.writeText("Copied!");
      }}
    >
      <Card
        className={cn(
          "cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-white",
          isSelected ? "border-white" : "",
        )}
        onClick={onClick}
      >
        <CardHeader className="py-3 border-b border-neutral-200 dark:border-neutral-600 w-full">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base uppercase">{title}</CardTitle>
              <CardDescription className="text-sm text-neutral-600 dark:text-neutral-400 max-w-48 truncate">
                {description}
              </CardDescription>
            </div>
            {isFavorite && (
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 shrink-0" />
            )}
          </div>
        </CardHeader>
        <CardContent className="mt-3">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary">{language}</Badge>
            <Badge variant="outline">{category}</Badge>
            {tags.slice(0, 2).map((tag, index) => {
              const tagName = typeof tag === "string" ? tag : tag?.name || "";
              return tagName ? (
                <Badge
                  key={`${tagName}-${index}`}
                  variant="outline"
                  className="text-xs"
                >
                  {tagName}
                </Badge>
              ) : null;
            })}
          </div>
        </CardContent>
      </Card>
    </SnippetContextMenu>
  );
}
