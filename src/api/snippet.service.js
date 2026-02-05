"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SnippetApiService = void 0;
class SnippetApiService {
    api;
    constructor(api) {
        this.api = api;
    }
    async getSnippets(options) {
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
        const response = await this.api.get(`/snippets?${params.toString()}`);
        if (Array.isArray(response)) {
            return response;
        }
        return response?.data || [];
    }
    async createSnippet(snippet) {
        return this.api.post("/snippets", snippet);
    }
    async updateSnippet(id, snippet) {
        return this.api.put(`/snippets/${id}`, snippet);
    }
    async deleteSnippet(id) {
        return this.api.delete(`/snippets/${id}`);
    }
    async getSnippet(id) {
        return this.api.get(`/snippets/${id}`);
    }
    async toggleFavorite(id) {
        return this.api.patch(`/snippets/${id}/favorite`);
    }
    async moveToFolder(id, folderPath) {
        return this.api.patch(`/snippets/${id}/move-to-folder`, {
            folderPath,
        });
    }
    async getFolders() {
        const response = await this.api.get("/snippets/folders/list");
        return response?.folders || [];
    }
    async createFolder(folderPath) {
        return this.api.post("/snippets/folders/create", { folderPath });
    }
    async deleteFolder(folderPath) {
        return this.api.delete(`/snippets/folders/${encodeURIComponent(folderPath)}`);
    }
    async renameFolder(folderPath, newPath) {
        return this.api.patch(`/snippets/folders/${encodeURIComponent(folderPath)}`, {
            newPath,
        });
    }
    async getSnippetsByFolder(folder) {
        return this.api.get("/snippets/folders/by-path", {
            folder: folder || "Uncategorized",
        });
    }
    async getVersionHistory(id) {
        return this.api.get(`/snippets/${id}/versions`);
    }
    async restoreVersion(id, versionId) {
        return this.api.post(`/snippets/${id}/versions/${versionId}/restore`);
    }
    async createShare(id, options) {
        return this.api.post(`/snippets/${id}/share`, options);
    }
    async listShares(id) {
        return this.api.get(`/snippets/${id}/shares`);
    }
    async deleteShare(shareId) {
        return this.api.delete(`/snippets/share/${shareId}`);
    }
    async exportSnippets(snippetIds, format = "json") {
        return this.api.post("/snippets/export", {
            snippetIds,
            format,
        });
    }
    async importSnippets(snippets, mergeDuplicates) {
        return this.api.post("/snippets/import", {
            snippets,
            mergeDuplicates,
        });
    }
    async bulkDelete(snippetIds) {
        return this.api.post("/snippets/bulk-delete", { snippetIds });
    }
}
exports.SnippetApiService = SnippetApiService;
//# sourceMappingURL=snippet.service.js.map