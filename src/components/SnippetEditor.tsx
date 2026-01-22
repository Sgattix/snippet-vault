"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import { useSnippetsContext } from "@/context/SnippetsContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { toast } from "sonner";
import { SnippetEditorHeader } from "./snippet-editor/SnippetEditorHeader";
import { SnippetEditorActions } from "./snippet-editor/SnippetEditorActions";
import { SnippetEditorEmptyState } from "./snippet-editor/SnippetEditorEmptyState";

interface SnippetEditorProps {
  snippetId: string | null;
  onEdit: () => void;
}

export default function SnippetEditor({
  snippetId,
  onEdit,
}: SnippetEditorProps) {
  const { getSnippetById, deleteSnippet, updateSnippet } = useSnippetsContext();
  const [isEditingInPlace, setIsEditingInPlace] = useState(false);
  const [editedCode, setEditedCode] = useState("");

  const snippet = snippetId ? getSnippetById(snippetId) : null;

  if (!snippet) {
    return <SnippetEditorEmptyState onEdit={onEdit} />;
  }

  const handleDelete = () => {
    if (confirm(`Delete "${snippet.title}"?`)) {
      deleteSnippet(snippet.id);
    }
  };

  const handleToggleFavorite = () => {
    updateSnippet(snippet.id, { isFavorite: !snippet.isFavorite });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      toast.success("Code copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleStartEdit = () => {
    setEditedCode(snippet.code);
    setIsEditingInPlace(true);
  };

  const handleSaveEdit = () => {
    if (!editedCode.trim()) {
      toast.error("Code cannot be empty");
      return;
    }
    updateSnippet(snippet.id, { code: editedCode.trim() });
    setIsEditingInPlace(false);
    toast.success("Snippet updated!");
  };

  const handleCancelEdit = () => {
    setIsEditingInPlace(false);
  };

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
            onToggleFavorite={handleToggleFavorite}
          />
          <SnippetEditorActions
            snippetId={snippet.id}
            isEditingInPlace={isEditingInPlace}
            onCopy={handleCopy}
            onStartEdit={handleStartEdit}
            onEditAllDetails={onEdit}
            onSaveEdit={handleSaveEdit}
            onCancelEdit={handleCancelEdit}
            onDelete={handleDelete}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <Editor
          height="100%"
          language={snippet.language}
          value={isEditingInPlace ? editedCode : snippet.code}
          onChange={(value) => {
            if (isEditingInPlace) {
              setEditedCode(value || "");
            }
          }}
          theme="vs-dark"
          options={{
            readOnly: !isEditingInPlace,
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            formatOnPaste: isEditingInPlace,
            automaticLayout: true,
          }}
        />
      </CardContent>
    </Card>
  );
}
