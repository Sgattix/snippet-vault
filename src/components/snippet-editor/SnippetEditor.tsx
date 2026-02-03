"use client";

import { useSnippetsContext } from "@/context/SnippetsContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SnippetEditorHeader } from "@/components/snippet-editor/SnippetEditorHeader";
import { SnippetEditorActions } from "@/components/snippet-editor/SnippetEditorActions";
import { SnippetEditorEmptyState } from "@/components/snippet-editor/SnippetEditorEmptyState";
import { SnippetEditorContent } from "@/components/snippet-editor/SnippetEditorContent";
import { useSnippetEditorState } from "@/hooks/useSnippetEditorState";
import { useSnippetActions } from "@/hooks/useSnippetActions";

interface SnippetEditorProps {
  snippetId: string | null;
  onEdit: () => void;
}

export default function SnippetEditor({
  snippetId,
  onEdit,
}: SnippetEditorProps) {
  const { getSnippetById } = useSnippetsContext();
  const { handleToggleFavorite, handleDelete } = useSnippetActions();
  const editorState = useSnippetEditorState("");

  const snippet = snippetId ? getSnippetById(snippetId) : null;

  if (!snippet) {
    return <SnippetEditorEmptyState onEdit={onEdit} />;
  }

  return (
    <Card className="h-[calc(100vh-280px)] flex flex-col animate-in fade-in slide-in-from-right-4 duration-300 border-2 border-primary/20">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <SnippetEditorHeader
            title={snippet.title}
            description={snippet.description}
            language={snippet.language}
            category={snippet.category}
            tags={snippet.tags}
            isFavorite={snippet.isFavorite}
            onToggleFavorite={() => handleToggleFavorite(snippet.id)}
          />
          <SnippetEditorActions
            snippetId={snippet.id}
            isEditingInPlace={editorState.isEditingInPlace}
            onCopy={() => {
              const code = editorState.isEditingInPlace
                ? editorState.editedCode
                : snippet.code;
              return Promise.resolve(); // handleCopy returns a promise
            }}
            onStartEdit={() => editorState.startEdit(snippet.code)}
            onEditAllDetails={onEdit}
            onSaveEdit={() => editorState.saveEdit(snippet.id)}
            onCancelEdit={editorState.cancelEdit}
            onDelete={() => handleDelete(snippet.id, snippet.title)}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <SnippetEditorContent
          language={snippet.language}
          code={
            editorState.isEditingInPlace ? editorState.editedCode : snippet.code
          }
          isEditing={editorState.isEditingInPlace}
          onCodeChange={editorState.setEditedCode}
        />
      </CardContent>
    </Card>
  );
}
