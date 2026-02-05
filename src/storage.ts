import * as vscode from "vscode";
import { AuthTokens } from "./api/client";

export class StorageManager {
  private memoryStorage: Map<string, any> = new Map();

  constructor(private context: vscode.ExtensionContext) {}

  // Global storage (persists across sessions)
  setGlobal(key: string, value: any): Thenable<void> {
    return this.context.globalState.update(key, value);
  }

  getGlobal(key: string): any {
    return this.context.globalState.get(key);
  }

  async deleteGlobal(key: string): Promise<void> {
    return this.context.globalState.update(key, undefined);
  }

  // Workspace storage (persists for current workspace)
  setWorkspace(key: string, value: any): Thenable<void> {
    return this.context.workspaceState.update(key, value);
  }

  getWorkspace(key: string): any {
    return this.context.workspaceState.get(key);
  }

  async deleteWorkspace(key: string): Promise<void> {
    return this.context.workspaceState.update(key, undefined);
  }

  // Memory storage (cleared on extension reload)
  setMemory(key: string, value: any): void {
    this.memoryStorage.set(key, value);
  }

  getMemory(key: string): any {
    return this.memoryStorage.get(key);
  }

  deleteMemory(key: string): void {
    this.memoryStorage.delete(key);
  }

  // Auth tokens (cached in memory for immediate access)
  setTokens(tokens: AuthTokens): Thenable<void> {
    this.setMemory("auth_tokens", tokens);
    return this.setGlobal("auth_tokens", tokens);
  }

  getTokens(): AuthTokens | null {
    // Try memory first for faster access
    const memoryTokens = this.getMemory("auth_tokens");
    if (memoryTokens) {
      return memoryTokens;
    }

    // Fall back to global storage
    return this.getGlobal("auth_tokens");
  }

  async clearTokens(): Promise<void> {
    this.deleteMemory("auth_tokens");
    return this.deleteGlobal("auth_tokens");
  }

  // User profile
  setUser(user: any): Thenable<void> {
    this.setMemory("user_profile", user);
    return this.setGlobal("user_profile", user);
  }

  getUser(): any {
    const memoryUser = this.getMemory("user_profile");
    if (memoryUser) {
      return memoryUser;
    }
    return this.getGlobal("user_profile");
  }

  async clearUser(): Promise<void> {
    this.deleteMemory("user_profile");
    return this.deleteGlobal("user_profile");
  }

  // Backend URL
  setBackendUrl(url: string): Thenable<void> {
    this.setMemory("backend_url", url);
    return this.setGlobal("backend_url", url);
  }

  getBackendUrl(): string {
    const memoryUrl = this.getMemory("backend_url");
    if (memoryUrl) {
      return memoryUrl;
    }
    return (
      this.getGlobal("backend_url") || "https://snippet-api.sgattix.online"
    );
  }

  // Cache snippets
  setSnippetsCache(snippets: any[]): void {
    this.setMemory("snippets_cache", snippets);
  }

  getSnippetsCache(): any[] {
    return this.getMemory("snippets_cache") || [];
  }

  clearSnippetsCache(): void {
    this.deleteMemory("snippets_cache");
  }

  // Cache folders
  setFoldersCache(folders: string[]): void {
    this.setMemory("folders_cache", folders);
  }

  getFoldersCache(): string[] {
    return this.getMemory("folders_cache") || [];
  }

  clearFoldersCache(): void {
    this.deleteMemory("folders_cache");
  }

  clearAllCache(): void {
    this.clearSnippetsCache();
    this.clearFoldersCache();
  }
}
