"use client";

import { useState, useEffect } from "react";
import { useSnippetsContext } from "@/context/SnippetsContext";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet";
import { SnippetFormFields } from "./snippet-form/SnippetFormFields";
import { SnippetFormSelectors } from "./snippet-form/SnippetFormSelectors";
import { SnippetFormTagsInput } from "./snippet-form/SnippetFormTagsInput";
import { SnippetFormCodeEditor } from "./snippet-form/SnippetFormCodeEditor";

interface SnippetFormProps {
  isOpen: boolean;
  onClose: () => void;
  snippetId: string | null;
  onSnippetSaved?: (snippetId: string) => void;
  defaultFolder?: string;
}

export default function SnippetForm({
  isOpen,
  onClose,
  snippetId,
  onSnippetSaved,
  defaultFolder,
}: SnippetFormProps) {
  const { createSnippet, updateSnippet, getSnippetById } = useSnippetsContext();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [category, setCategory] = useState("Other");
  const [tags, setTags] = useState<string[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [folder, setFolder] = useState(defaultFolder || "Uncategorized");
  const [tagInput, setTagInput] = useState("");

  const isEditMode = !!snippetId && isOpen;
  const snippet = isEditMode ? getSnippetById(snippetId) : null;

  useEffect(() => {
    if (isEditMode && snippet) {
      setTitle(snippet.title);
      setDescription(snippet.description);
      setCode(snippet.code);
      setLanguage(snippet.language);
      setCategory(snippet.category);
      setTags(snippet.tags);
      setIsFavorite(snippet.isFavorite);
      setFolder(snippet.folder || "Uncategorized");
    } else {
      resetForm();
      if (defaultFolder) {
        setFolder(defaultFolder);
      }
    }
  }, [snippetId, isEditMode, snippet, defaultFolder]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCode("");
    setLanguage("javascript");
    setCategory("Other");
    setTags([]);
    setIsFavorite(false);
    setFolder(defaultFolder || "Uncategorized");
    setTagInput("");
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Title is required");
      return;
    }
    if (!code.trim()) {
      alert("Code is required");
      return;
    }

    const snippetData = {
      title: title.trim(),
      description: description.trim(),
      code: code.trim(),
      language,
      category,
      tags,
      isFavorite,
      folder,
    };

    if (isEditMode && snippetId) {
      updateSnippet(snippetId, snippetData);
      onSnippetSaved?.(snippetId);
    } else {
      const newId = Date.now().toString();
      createSnippet(snippetData);
      onSnippetSaved?.(newId);
    }

    onClose();
    resetForm();
  };

  const handleClose = () => {
    onClose();
    if (!isEditMode) {
      resetForm();
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent className="overflow-y-auto dark:text-white dark:bg-neutral-900 bg-white lg:min-w-3xl min-w-screen">
        <SheetHeader>
          <SheetTitle>
            {isEditMode ? "Edit Snippet" : "Create New Snippet"}
          </SheetTitle>
          <SheetDescription>
            {isEditMode
              ? "Update your code snippet"
              : "Add a new snippet to your collection"}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <SnippetFormFields
            title={title}
            description={description}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
          />

          <SnippetFormSelectors
            language={language}
            category={category}
            onLanguageChange={setLanguage}
            onCategoryChange={setCategory}
          />

          <SnippetFormTagsInput
            tags={tags}
            tagInput={tagInput}
            onTagInputChange={setTagInput}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
          />

          <SnippetFormCodeEditor
            code={code}
            language={language}
            onCodeChange={setCode}
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="favorite"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
              className="w-4 h-4"
            />
            <label
              htmlFor="favorite"
              className="text-sm font-medium cursor-pointer"
            >
              Mark as favorite
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit">
              {isEditMode ? "Update" : "Create"} Snippet
            </Button>
          </DialogFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
