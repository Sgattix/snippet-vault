import { useMemo } from "react";

export function useFolderBreadcrumb(path: string) {
  const segments = useMemo(() => {
    if (!path || path === "Uncategorized") {
      return [];
    }
    return path.split("/").filter(Boolean);
  }, [path]);

  const breadcrumbs = useMemo(() => {
    const items = ["Uncategorized"];
    let currentPath = "";

    for (const segment of segments) {
      currentPath = currentPath ? `${currentPath}/${segment}` : segment;
      items.push(currentPath);
    }

    return items;
  }, [segments]);

  return {
    segments,
    breadcrumbs,
  };
}
