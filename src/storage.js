"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageManager = void 0;
class StorageManager {
    context;
    memoryStorage = new Map();
    constructor(context) {
        this.context = context;
    }
    // Global storage (persists across sessions)
    setGlobal(key, value) {
        return this.context.globalState.update(key, value);
    }
    getGlobal(key) {
        return this.context.globalState.get(key);
    }
    async deleteGlobal(key) {
        return this.context.globalState.update(key, undefined);
    }
    // Workspace storage (persists for current workspace)
    setWorkspace(key, value) {
        return this.context.workspaceState.update(key, value);
    }
    getWorkspace(key) {
        return this.context.workspaceState.get(key);
    }
    async deleteWorkspace(key) {
        return this.context.workspaceState.update(key, undefined);
    }
    // Memory storage (cleared on extension reload)
    setMemory(key, value) {
        this.memoryStorage.set(key, value);
    }
    getMemory(key) {
        return this.memoryStorage.get(key);
    }
    deleteMemory(key) {
        this.memoryStorage.delete(key);
    }
    // Auth tokens (cached in memory for immediate access)
    setTokens(tokens) {
        this.setMemory("auth_tokens", tokens);
        return this.setGlobal("auth_tokens", tokens);
    }
    getTokens() {
        // Try memory first for faster access
        const memoryTokens = this.getMemory("auth_tokens");
        if (memoryTokens) {
            return memoryTokens;
        }
        // Fall back to global storage
        return this.getGlobal("auth_tokens");
    }
    async clearTokens() {
        this.deleteMemory("auth_tokens");
        return this.deleteGlobal("auth_tokens");
    }
    // User profile
    setUser(user) {
        this.setMemory("user_profile", user);
        return this.setGlobal("user_profile", user);
    }
    getUser() {
        const memoryUser = this.getMemory("user_profile");
        if (memoryUser) {
            return memoryUser;
        }
        return this.getGlobal("user_profile");
    }
    async clearUser() {
        this.deleteMemory("user_profile");
        return this.deleteGlobal("user_profile");
    }
    // Backend URL
    setBackendUrl(url) {
        this.setMemory("backend_url", url);
        return this.setGlobal("backend_url", url);
    }
    getBackendUrl() {
        const memoryUrl = this.getMemory("backend_url");
        if (memoryUrl) {
            return memoryUrl;
        }
        return (this.getGlobal("backend_url") || "https://snippet-api.sgattix.online");
    }
    // Cache snippets
    setSnippetsCache(snippets) {
        this.setMemory("snippets_cache", snippets);
    }
    getSnippetsCache() {
        return this.getMemory("snippets_cache") || [];
    }
    clearSnippetsCache() {
        this.deleteMemory("snippets_cache");
    }
    // Cache folders
    setFoldersCache(folders) {
        this.setMemory("folders_cache", folders);
    }
    getFoldersCache() {
        return this.getMemory("folders_cache") || [];
    }
    clearFoldersCache() {
        this.deleteMemory("folders_cache");
    }
    clearAllCache() {
        this.clearSnippetsCache();
        this.clearFoldersCache();
    }
}
exports.StorageManager = StorageManager;
//# sourceMappingURL=storage.js.map