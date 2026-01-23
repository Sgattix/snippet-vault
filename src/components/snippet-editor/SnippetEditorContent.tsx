import Editor from "@monaco-editor/react";

interface SnippetEditorContentProps {
  language: string;
  code: string;
  isEditing: boolean;
  onCodeChange: (value: string) => void;
}

export function SnippetEditorContent({
  language,
  code,
  isEditing,
  onCodeChange,
}: SnippetEditorContentProps) {
  return (
    <Editor
      height="100%"
      language={language}
      value={code}
      onChange={(value) => {
        if (isEditing) {
          onCodeChange(value || "");
        }
      }}
      theme="vs-dark"
      options={{
        readOnly: !isEditing,
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        formatOnPaste: isEditing,
        automaticLayout: true,
      }}
    />
  );
}
