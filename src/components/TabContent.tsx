"use client";

import { ReactNode } from "react";
import { useUIState } from "@/context/UIStateContext";
import { cn } from "@/lib/utils";

interface TabContentProps {
  tabId: "snippets" | "editor" | "settings";
  children: ReactNode;
  className?: string;
}

export function TabContent({ tabId, children, className }: TabContentProps) {
  const { activeMobileTab } = useUIState();

  return (
    <div
      className={cn(
        "md:block",
        activeMobileTab === tabId ? "block" : "hidden",
        className
      )}
    >
      {children}
    </div>
  );
}
