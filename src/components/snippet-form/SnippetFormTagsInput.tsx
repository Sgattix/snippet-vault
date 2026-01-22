import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface SnippetFormTagsInputProps {
  tags: string[];
  tagInput: string;
  onTagInputChange: (value: string) => void;
  onAddTag: () => void;
  onRemoveTag: (tag: string) => void;
}

export function SnippetFormTagsInput({
  tags,
  tagInput,
  onTagInputChange,
  onAddTag,
  onRemoveTag,
}: SnippetFormTagsInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onAddTag();
    }
  };

  return (
    <div>
      <label className="text-sm font-medium">Tags</label>
      <div className="flex gap-2 mb-2">
        <Input
          value={tagInput}
          onChange={(e) => onTagInputChange(e.target.value)}
          placeholder="Add a tag..."
          onKeyDown={handleKeyDown}
        />
        <Button type="button" onClick={onAddTag} variant="outline">
          Add
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags
          .map((tag: string | { name: string }) =>
            typeof tag === "string" ? tag : tag?.name || "",
          )
          .filter(Boolean)
          .map((tagName) => (
            <Badge key={tagName} variant="secondary" className="gap-1">
              {tagName}
              <X
                className="w-3 h-3 cursor-pointer"
                onClick={() => onRemoveTag(tagName)}
              />
            </Badge>
          ))}
      </div>
    </div>
  );
}
