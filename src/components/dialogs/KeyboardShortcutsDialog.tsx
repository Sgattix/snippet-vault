"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HelpCircle, X } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface KeyboardShortcut {
  key: string;
  description: string;
  category: "Navigation" | "Editing" | "Search";
  context?: string;
}

const SHORTCUTS: KeyboardShortcut[] = [
  {
    key: "Ctrl + Alt + N",
    description: "Create new snippet",
    category: "Editing",
  },
  {
    key: "Escape",
    description: "Close dialog or deselect snippet",
    category: "Navigation",
  },
  {
    key: "↑ Arrow Up",
    description: "Navigate to previous snippet",
    category: "Navigation",
    context: "When list is focused",
  },
  {
    key: "↓ Arrow Down",
    description: "Navigate to next snippet",
    category: "Navigation",
    context: "When list is focused",
  },
  {
    key: "Ctrl + K",
    description: "Focus search bar",
    category: "Search",
  },
  {
    key: "?",
    description: "Show this keyboard shortcuts dialog",
    category: "Navigation",
  },
];

const CATEGORIES = ["Navigation", "Editing", "Search"] as const;

export function KeyboardShortcutsDialog() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only trigger on '?' key when not in an input field
      if (e.key === "?" || e.key === "/") {
        const target = e.target as HTMLElement;
        const isInput =
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.contentEditable === "true";

        if (!isInput) {
          e.preventDefault();
          setIsOpen(true);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsOpen(true)}
            className="hover:bg-slate-100 dark:hover:bg-slate-800 lg:flex hidden"
            name="Keyboard Shortcuts"
          >
            <HelpCircle className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Keyboard shortcuts (Press ?)</TooltipContent>
      </Tooltip>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="lg:max-w-2xl max-w-full bg-white dark:bg-neutral-900 text-black dark:text-white p-4 md:p-6">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl md:text-2xl">
                  ⌨️ Keyboard Shortcuts
                </DialogTitle>
                <DialogDescription>
                  Master these shortcuts to navigate faster
                </DialogDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="shrink-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="space-y-6 max-h-96 overflow-y-auto pr-2">
            {CATEGORIES.map((category) => {
              const categoryShortcuts = SHORTCUTS.filter(
                (s) => s.category === category,
              );
              if (categoryShortcuts.length === 0) return null;

              return (
                <div key={category}>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-muted-foreground" />
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {categoryShortcuts.map((shortcut) => (
                      <div
                        key={shortcut.key}
                        className="flex items-start justify-between gap-4 p-3 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">
                            {shortcut.description}
                          </p>
                          {shortcut.context && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {shortcut.context}
                            </p>
                          )}
                        </div>
                        <Badge
                          variant="secondary"
                          className="shrink-0 font-mono text-xs"
                        >
                          {shortcut.key}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4 mt-4">
            <p className="text-xs text-muted-foreground">
              💡 Tip: Press <kbd className="px-2 py-1 bg-neutral-100 dark:bg-neutral-800 rounded text-xs font-mono">?</kbd> anytime to open this dialog
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
