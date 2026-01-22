function Header({ children }: { children?: React.ReactNode }) {
  return (
    <div className="p-6 md:p-8 border-b border-neutral-200 dark:border-neutral-800 bg-linear-to-r from-blue-500/10 to-indigo-500/10 rounded-t-2xl min-w-2/3">
      <div className="flex items-center justify-between flex-wrap">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
            SnippetVault 🔐
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Your personal code snippet library
          </p>
        </div>
        <div className="flex gap-2 items-center">{children}</div>
      </div>
    </div>
  );
}

export default Header;
