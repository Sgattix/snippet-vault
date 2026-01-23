import { Button } from "@/components/ui/button";
import { Copy, EditIcon, BoltIcon, Trash2, Check, X } from "lucide-react";
import { VersionHistory } from "../VersionHistory";
import { ShareManagement } from "../ShareManagement";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface SnippetEditorActionsProps {
  snippetId: string;
  isEditingInPlace: boolean;
  onCopy: () => void;
  onStartEdit: () => void;
  onEditAllDetails: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
}

export function SnippetEditorActions({
  snippetId,
  isEditingInPlace,
  onCopy,
  onStartEdit,
  onEditAllDetails,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: SnippetEditorActionsProps) {
  return (
    <div className="flex gap-1 md:gap-2 shrink-0 flex-wrap md:flex-nowrap justify-end md:justify-start">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={onCopy}
            className="hover:bg-green-50 dark:hover:bg-green-950 hover:text-green-600 transition-colors"
            title="Copy code"
          >
            <Copy className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Copy code</TooltipContent>
      </Tooltip>

      {!isEditingInPlace && (
        <>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={onStartEdit}
                title="Edit code directly"
                className="hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 transition-colors"
              >
                <EditIcon className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit code</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={onEditAllDetails}
                title="Edit all details"
                className="hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-600 transition-colors"
              >
                <BoltIcon className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit all details</TooltipContent>
          </Tooltip>
        </>
      )}

      {isEditingInPlace && (
        <>
          <Button
            size="icon"
            onClick={onSaveEdit}
            className="bg-green-600 hover:bg-green-700 transition-all"
            title="Save changes"
          >
            <Check className="w-4 h-4" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={onCancelEdit}
            title="Cancel edit"
            className="transition-all"
          >
            <X className="w-4 h-4" />
          </Button>
        </>
      )}

      {!isEditingInPlace && (
        <>
          <VersionHistory snippetId={snippetId} variant="compact" />
          <ShareManagement snippetId={snippetId} variant="compact" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="destructive"
                size="icon"
                onClick={onDelete}
                className="transition-all"
                title="Delete snippet"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete snippet</TooltipContent>
          </Tooltip>
        </>
      )}
    </div>
  );
}
