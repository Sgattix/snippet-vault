import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { StorageManager } from "../storage";
import { SnippetApiService, Snippet } from "../api/snippet.service";
import { AuthApiService } from "../api/auth.service";

export class SidebarProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = "snippetvault-sidebar";
  private view?: vscode.WebviewView;
  private snippetIndex: Map<string, Snippet> = new Map();
  private expandedFolders: Set<string> = new Set();

  constructor(
    private context: vscode.ExtensionContext,
    private storage: StorageManager,
    private snippetService: SnippetApiService,
    private authService: AuthApiService,
  ) {}

  public async resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    token: vscode.CancellationToken,
  ) {
    this.view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this.context.extensionUri],
    };

    try {
      webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);
      this.setupMessageListener();
    } catch (error) {
      console.error("Error resolving webview:", error);
      webviewView.webview.html = "<p>Error loading sidebar</p>";
    }
  }

  private setupMessageListener() {
    if (!this.view) {
      console.error("View is not initialized");
      return;
    }

    this.view.webview.onDidReceiveMessage(async (message) => {
      switch (message.command) {
        case "init":
          await this.handleInit();
          break;
        case "login":
          await vscode.commands.executeCommand("snippetvault.login");
          break;
        case "signup":
          await vscode.commands.executeCommand("snippetvault.signup");
          break;
        case "logout":
          await vscode.commands.executeCommand("snippetvault.logout");
          break;
        case "refreshData":
          await this.handleInit();
          break;
        case "selectSnippet":
          await this.handleSelectSnippet(message.snippetId);
          break;
        case "createSnippet":
          await vscode.commands.executeCommand(
            "snippetvault.createFromSelection",
          );
          break;
        case "createFolder":
          await vscode.commands.executeCommand("snippetvault.createFolder");
          break;
        case "deleteSnippet":
          await vscode.commands.executeCommand(
            "snippetvault.deleteSnippet",
            message.snippetId,
            message.title,
          );
          this.handleInit();
          break;
        case "toggleFavorite":
          await vscode.commands.executeCommand(
            "snippetvault.toggleFavorite",
            message.snippetId,
          );
          this.handleInit();
          break;
        case "toggleFolder":
          this.toggleFolderExpanded(message.folder);
          this.updateFolderUI();
          break;
        case "openSnippet":
          await vscode.commands.executeCommand(
            "snippetvault.openSnippet",
            this.snippetIndex.get(message.snippetId),
          );
          break;
        case "copySnippet":
          await vscode.commands.executeCommand(
            "snippetvault.copySnippetCode",
            this.snippetIndex.get(message.snippetId),
          );
          break;
        case "insertSnippet":
          await vscode.commands.executeCommand(
            "snippetvault.insertSnippet",
            this.snippetIndex.get(message.snippetId),
          );
          break;
        case "editSnippet":
          await vscode.commands.executeCommand(
            "snippetvault.showDetail",
            this.snippetIndex.get(message.snippetId),
          );
          break;
        case "moveToFolder":
          await this.handleMoveToFolder(message.snippetId, message.folder);
          break;
      }
    });
  }

  private async handleInit() {
    try {
      console.log("[Sidebar] handleInit() called");
      const user = this.storage.getUser();
      console.log("[Sidebar] User:", user);
      const snippets = await this.getSnippets();
      console.log("[Sidebar] Fetched snippets:", snippets.length);
      const folders = await this.getFolders();
      console.log("[Sidebar] Fetched folders:", folders.length);

      console.log(
        "[Sidebar] Sending init message with",
        snippets.length,
        "snippets",
      );
      this.view?.webview.postMessage({
        command: "init",
        user,
        snippets,
        folders,
      });
    } catch (error) {
      console.error("[Sidebar] Error in handleInit:", error);
      this.view?.webview.postMessage({
        command: "init",
        user: null,
        snippets: [],
        folders: [],
      });
    }
  }

  private async handleSelectSnippet(snippetId: string) {
    const snippet = this.snippetIndex.get(snippetId);
    if (snippet) {
      await vscode.commands.executeCommand("snippetvault.showDetail", snippet);
    }
  }

  private async handleMoveToFolder(snippetId: string, folder: string) {
    try {
      await this.snippetService.moveToFolder(snippetId, folder);
      this.storage.clearSnippetsCache();
      this.storage.clearFoldersCache();
      await this.handleInit();
      vscode.window.showInformationMessage(`Snippet moved to "${folder}"!`);
    } catch (error: any) {
      vscode.window.showErrorMessage(
        `Failed to move snippet: ${error.response?.data?.message || error.message}`,
      );
    }
  }

  private async getSnippets(): Promise<Snippet[]> {
    try {
      console.log("[Sidebar] getSnippets() called");
      const cached = this.storage.getSnippetsCache();
      console.log("[Sidebar] Cached snippets:", cached.length);
      if (cached.length > 0) {
        console.log("[Sidebar] Using cached snippets");
        this.updateSnippetIndex(cached as Snippet[]);
        return cached;
      }

      console.log("[Sidebar] Fetching snippets from API...");
      const snippets = await this.snippetService.getSnippets({
        limit: 50,
      });

      console.log("[Sidebar] Got snippets from API:", snippets.length);
      this.updateSnippetIndex(snippets as Snippet[]);
      this.storage.setSnippetsCache(snippets as any);
      return snippets as Snippet[];
    } catch (error) {
      console.error("[Sidebar] Error fetching snippets:", error);
      return [];
    }
  }

  private updateSnippetIndex(snippets: Snippet[]) {
    this.snippetIndex.clear();
    snippets.forEach((snippet) => {
      if (snippet?.id) {
        this.snippetIndex.set(snippet.id, snippet);
      }
    });
  }

  private async getFolders(): Promise<string[]> {
    try {
      const cached = this.storage.getFoldersCache();
      if (cached.length > 0) {
        return cached;
      }

      const folders = await this.snippetService.getFolders();
      this.storage.setFoldersCache(folders as string[]);
      return folders as string[];
    } catch (error) {
      console.error("Error fetching folders:", error);
      return [];
    }
  }

  private toggleFolderExpanded(folder: string) {
    if (this.expandedFolders.has(folder)) {
      this.expandedFolders.delete(folder);
    } else {
      this.expandedFolders.add(folder);
    }
  }

  private updateFolderUI() {
    this.handleInit();
  }

  public setSearchResults(results: Snippet[]) {
    // Search functionality removed - use folder navigation instead
  }

  public refresh() {
    this.storage.clearAllCache();
    this.expandedFolders.clear();
    this.handleInit();
  }

  private getHtmlForWebview(webview: vscode.Webview): string {
    const htmlPath = vscode.Uri.joinPath(
      this.context.extensionUri,
      "src",
      "webview",
      "sidebar.html",
    );

    let html = fs.readFileSync(htmlPath.fsPath, "utf8");
    return html;
  }
}
