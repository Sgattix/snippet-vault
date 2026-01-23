"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useCallback,
  useMemo,
} from "react";

type MobileTab = "snippets" | "editor" | "settings";

interface UIStateContextType {
  // Sidebar
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // View mode
  viewMode: "list" | "grid";
  setViewMode: (mode: "list" | "grid") => void;

  // Form state
  isFormOpen: boolean;
  formAction: "new" | "edit" | null;
  openForm: (action: "new" | "edit") => void;
  closeForm: () => void;

  // Move dialog
  isMoveDialogOpen: boolean;
  setIsMoveDialogOpen: (open: boolean) => void;

  // Mobile tab navigation
  activeMobileTab: MobileTab;
  setActiveMobileTab: (tab: MobileTab) => void;
}

const UIStateContext = createContext<UIStateContextType | undefined>(undefined);

export function UIStateProvider({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formAction, setFormAction] = useState<"new" | "edit" | null>(null);
  const [isMoveDialogOpen, setIsMoveDialogOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTab>("snippets");

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const openForm = useCallback((action: "new" | "edit") => {
    setFormAction(action);
    setIsFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setIsFormOpen(false);
    setFormAction(null);
  }, []);

  const value = useMemo<UIStateContextType>(
    () => ({
      isSidebarOpen,
      setIsSidebarOpen,
      toggleSidebar,
      viewMode,
      setViewMode,
      isFormOpen,
      formAction,
      openForm,
      closeForm,
      isMoveDialogOpen,
      setIsMoveDialogOpen,
      activeMobileTab,
      setActiveMobileTab,
    }),
    [
      isSidebarOpen,
      viewMode,
      isFormOpen,
      formAction,
      isMoveDialogOpen,
      activeMobileTab,
      toggleSidebar,
      openForm,
      closeForm,
    ]
  );

  return (
    <UIStateContext.Provider value={value}>
      {children}
    </UIStateContext.Provider>
  );
}

export function useUIState() {
  const context = useContext(UIStateContext);
  if (!context) {
    throw new Error("useUIState must be used within a UIStateProvider");
  }
  return context;
}
