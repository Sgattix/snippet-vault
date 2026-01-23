import { useSnippetsContext } from "@/context/SnippetsContext";
import { useCallback } from "react";

export function useSnippetSearch() {
  const {
    searchQuery,
    setSearchQuery,
    selectedTags,
    handleTagSelect,
    selectedLanguages,
    handleLanguageSelect,
    sortBy,
    setSortBy,
    favouritesOnly,
    handleFavouritesToggle,
    clearAllFilters,
  } = useSnippetsContext();

  const updateSearchQuery = useCallback(
    (query: string) => {
      setSearchQuery(query);
    },
    [setSearchQuery],
  );

  const toggleTag = useCallback(
    (tag: string) => {
      handleTagSelect(tag);
    },
    [handleTagSelect],
  );

  const toggleLanguage = useCallback(
    (language: string) => {
      handleLanguageSelect(language);
    },
    [handleLanguageSelect],
  );

  const updateSort = useCallback(
    (sort: any) => {
      setSortBy(sort);
    },
    [setSortBy],
  );

  const toggleFavourites = useCallback(() => {
    handleFavouritesToggle();
  }, [handleFavouritesToggle]);

  const resetFilters = useCallback(() => {
    clearAllFilters();
  }, [clearAllFilters]);

  return {
    searchQuery,
    updateSearchQuery,
    selectedTags,
    toggleTag,
    selectedLanguages,
    toggleLanguage,
    sortBy,
    updateSort,
    favouritesOnly,
    toggleFavourites,
    resetFilters,
  };
}
