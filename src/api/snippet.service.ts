import { ApiClient } from "./client";

export interface SnippetDto {
  title: string;
  description?: string;
  code: string;
  language: string;
  category?: string;
  folder?: string;
  tags?: string[];
  isFavourite?: boolean;
}

export interface Snippet extends SnippetDto {
  id: string;
  createdAt: string;
  updatedAt: string;
  authorid: number;
  clientVersion: number;
  syncStatus: string;
  conflictData?: string;
}

export interface SnippetVersion {
  id: string;
  createdAt: string;
  snippetId: string;
  code: string;
  title: string;
  description?: string;
  changeNote?: string;
  versionNumber: number;
}

export interface SnippetShare {
  id: string;
  createdAt: string;
  shareToken: string;
  isPublic: boolean;
  accessLevel: "read" | "write";
  expiresAt?: string;
}

export class SnippetApiService {
  constructor(private api: ApiClient) {}

  async getSnippets(options?: {
    search?: string;
    tags?: string[];
    languages?: string[];
    sortBy?: string;
    favoritesOnly?: boolean;
    folder?: string;
    page?: number;
    limit?: number;
  }) {
    const params = new URLSearchParams();
    if (options?.search) {
      params.append("search", options.search);
    }
    if (options?.tags?.length) {
      params.append("tags", options.tags.join(","));
    }
    if (options?.languages?.length) {
      params.append("languages", options.languages.join(","));
    }
    if (options?.sortBy) {
      params.append("sortBy", options.sortBy);
    }
    if (options?.favoritesOnly) {
      params.append("favoritesOnly", "true");
    }
    if (options?.folder) {
      params.append("folder", options.folder);
    }
    if (options?.page) {
      params.append("page", options.page.toString());
    }
    if (options?.limit) {
      params.append("limit", options.limit.toString());
    }

    const response = await this.api.get<
      | Snippet[]
      | { data: Snippet[]; total: number; page: number; limit: number }
    >(`/snippets?${params.toString()}`);

    if (Array.isArray(response)) {
      return response;
    }

    return response?.data || [];
  }

  async createSnippet(snippet: SnippetDto) {
    return this.api.post<Snippet>("/snippets", snippet);
  }

  async updateSnippet(id: string, snippet: Partial<SnippetDto>) {
    return this.api.put<Snippet>(`/snippets/${id}`, snippet);
  }

  async deleteSnippet(id: string) {
    return this.api.delete(`/snippets/${id}`);
  }

  async getSnippet(id: string) {
    return this.api.get<Snippet>(`/snippets/${id}`);
  }

  async toggleFavorite(id: string) {
    return this.api.patch<Snippet>(`/snippets/${id}/favorite`);
  }

  async moveToFolder(id: string, folderPath: string) {
    return this.api.patch<Snippet>(`/snippets/${id}/move-to-folder`, {
      folderPath,
    });
  }

  async getFolders() {
    const response = await this.api.get<{ folders: string[]; tree: any }>(
      "/snippets/folders/list",
    );
    return response?.folders || [];
  }

  async createFolder(folderPath: string) {
    return this.api.post("/snippets/folders/create", { folderPath });
  }

  async deleteFolder(folderPath: string) {
    return this.api.delete(
      `/snippets/folders/${encodeURIComponent(folderPath)}`,
    );
  }

  async renameFolder(folderPath: string, newPath: string) {
    return this.api.patch(
      `/snippets/folders/${encodeURIComponent(folderPath)}`,
      {
        newPath,
      },
    );
  }

  async getSnippetsByFolder(folder?: string) {
    return this.api.get<Snippet[]>("/snippets/folders/by-path", {
      folder: folder || "Uncategorized",
    });
  }

  async getVersionHistory(id: string) {
    return this.api.get<SnippetVersion[]>(`/snippets/${id}/versions`);
  }

  async restoreVersion(id: string, versionId: string) {
    return this.api.post(`/snippets/${id}/versions/${versionId}/restore`);
  }

  async createShare(
    id: string,
    options?: {
      isPublic?: boolean;
      accessLevel?: "read" | "write";
      expiresAt?: Date;
    },
  ) {
    return this.api.post<SnippetShare>(`/snippets/${id}/share`, options);
  }

  async listShares(id: string) {
    return this.api.get<SnippetShare[]>(`/snippets/${id}/shares`);
  }

  async deleteShare(shareId: string) {
    return this.api.delete(`/snippets/share/${shareId}`);
  }

  async exportSnippets(
    snippetIds?: string[],
    format: "json" | "markdown" = "json",
  ) {
    return this.api.post("/snippets/export", {
      snippetIds,
      format,
    });
  }

  async importSnippets(snippets: SnippetDto[], mergeDuplicates?: boolean) {
    return this.api.post("/snippets/import", {
      snippets,
      mergeDuplicates,
    });
  }

  async bulkDelete(snippetIds: string[]) {
    return this.api.post("/snippets/bulk-delete", { snippetIds });
  }
}
