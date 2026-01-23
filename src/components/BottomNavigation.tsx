"use client";

import { FileText, Code2, Settings, Plus, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIState } from "@/context/UIStateContext";

interface BottomNavigationProps {
  onNewSnippet: () => void;
  onImportExport: () => void;
}

export function BottomNavigation({ onNewSnippet, onImportExport }: BottomNavigationProps) {
  const { activeMobileTab, setActiveMobileTab } = useUIState();

  const tabs = [
    {
      id: "snippets" as const,
      label: "Snippets",
      icon: FileText,
    },
    {
      id: "editor" as const,
      label: "Editor",
      icon: Code2,
    },
    {
      id: "settings" as const,
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 md:hidden z-50">
      <div className="flex justify-around items-end">
        {/* Import/Export Button */}
        <button
          onClick={onImportExport}
          className={cn(
            "flex-1 flex flex-col items-center justify-center py-3 px-4 text-xs font-medium transition-colors",
            "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
          )}
          title="Import/Export snippets"
        >
          <Upload className="w-6 h-6 mb-1" />
          <span className="text-xs">IO</span>
        </button>

        {tabs.slice(0, 1).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveMobileTab(id)}
            className={cn(
              "flex-1 flex flex-col items-center justify-center py-3 px-4 text-xs font-medium transition-colors",
              activeMobileTab === id
                ? "text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 dark:border-blue-400"
                : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
            )}
          >
            <Icon className="w-6 h-6 mb-1" />
            {label}
          </button>
        ))}

        {/* Floating Action Button */}
        <div className="flex-1 flex justify-center -translate-y-1/2">
          <button
            onClick={onNewSnippet}
            className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full p-4 shadow-lg transition-all active:scale-95 flex items-center justify-center"
            title="Create new snippet"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {tabs.slice(1).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveMobileTab(id)}
            className={cn(
              "flex-1 flex flex-col items-center justify-center py-3 px-4 text-xs font-medium transition-colors",
              activeMobileTab === id
                ? "text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 dark:border-blue-400"
                : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200"
            )}
          >
            <Icon className="w-6 h-6 mb-1" />
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
