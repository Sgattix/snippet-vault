import Editor from "@monaco-editor/react";

interface SnippetFormCodeEditorProps {
  code: string;
  language: string;
  onCodeChange: (value: string) => void;
}

export function SnippetFormCodeEditor({
  code,
  language,
  onCodeChange,
}: SnippetFormCodeEditorProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Code *</label>
      <div className="border border-neutral-700 rounded-md overflow-hidden h-72">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={(value) => onCodeChange(value || "")}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            wordWrap: "on",
            formatOnPaste: true,
          }}
        />
      </div>
    </div>
  );
}
