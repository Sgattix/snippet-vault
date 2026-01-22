function Shortcuts() {
  return (
    <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50">
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground justify-center">
        <span>
          <kbd className="px-2 py-1 bg-white dark:bg-neutral-800 rounded border">
            Ctrl+K
          </kbd>
          Search
        </span>
        <span>
          <kbd className="px-2 py-1 bg-white dark:bg-neutral-800 rounded border">
            Ctrl+Alt+N
          </kbd>{" "}
          New
        </span>
        <span>
          <kbd className="px-2 py-1 bg-white dark:bg-neutral-800 rounded border">
            ↑↓
          </kbd>{" "}
          Navigate
        </span>
        <span>
          <kbd className="px-2 py-1 bg-white dark:bg-neutral-800 rounded border">
            Esc
          </kbd>{" "}
          Close
        </span>
      </div>
    </div>
  );
}

export default Shortcuts;
