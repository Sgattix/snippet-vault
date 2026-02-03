import SnippetEditor from "@/components/snippet-editor/SnippetEditor";

interface MainContentProps {
  snippetId: string | null;
  onEditSnippet: () => void;
}

export function MainContent({ snippetId, onEditSnippet }: MainContentProps) {
  return (
    <div className="lg:col-span-8 xl:col-span-9">
      <div className="p-4 md:p-6 h-full">
        <SnippetEditor snippetId={snippetId} onEdit={onEditSnippet} />
      </div>
    </div>
  );
}
