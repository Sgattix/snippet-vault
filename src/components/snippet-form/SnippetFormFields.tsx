import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface SnippetFormFieldsProps {
  title: string;
  description: string;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}

export function SnippetFormFields({
  title,
  description,
  onTitleChange,
  onDescriptionChange,
}: SnippetFormFieldsProps) {
  return (
    <>
      <div>
        <label className="text-sm font-medium">Title *</label>
        <Input
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="e.g., Debounce Hook"
          required
        />
      </div>

      <div>
        <label className="text-sm font-medium">Description</label>
        <Textarea
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Brief description of what this snippet does..."
          rows={2}
        />
      </div>
    </>
  );
}
