import * as vscode from "vscode";
import { ApiClient } from "./api/client";
import { AuthApiService } from "./api/auth.service";
import { SnippetApiService } from "./api/snippet.service";
import { StorageManager } from "./storage";
import { SidebarProvider } from "./webview/sidebarProvider";
import {
  registerAuthCommands,
  registerSnippetCommands,
  registerEditorCommands,
  registerConfigCommands,
} from "./commands";
import { SnippetDetailProvider } from "./webview/detailProvider";

// Global service instances
let apiClient: ApiClient;
let authService: AuthApiService;
let snippetService: SnippetApiService;
let storage: StorageManager;
let sidebarProvider: SidebarProvider;
let detailProvider: SnippetDetailProvider;

export async function activate(context: vscode.ExtensionContext) {
  console.log(`
 __        _                  _                      _ _   
/ _\\_ __ (_)_ __  _ __   ___| |_/\\   /\\__ _ _   _| | |_ 
\\ \\| '_ \\| | '_ \\| '_ \\ / _ \\ __\\ \\ / / _\` | | | | | __|
_\\ \\ | | | | |_) | |_) |  __/ |_ \\ V / (_| | |_| | | |_ 
\\__/_| |_|_| .__/| .__/ \\___|\__| \\_/ \\__,_|\\__,_|_|\\__|
           |_|   |_|   The Ultimate Snippet Manager for VSCode                               
		   `);

  try {
    // Initialize managers
    storage = new StorageManager(context);
    const backendUrl = storage.getBackendUrl();
    console.log("Backend URL:", backendUrl);

    apiClient = new ApiClient({
      baseUrl: backendUrl,
    });

    const savedTokens = storage.getTokens();
    if (savedTokens) {
      apiClient.setTokens(savedTokens);
      console.log("Tokens restored from storage");
    }

    authService = new AuthApiService(apiClient);
    snippetService = new SnippetApiService(apiClient);
    console.log("Services initialized");

    sidebarProvider = new SidebarProvider(
      context,
      storage,
      snippetService,
      authService,
    );

    const disposable = vscode.window.registerWebviewViewProvider(
      "snippetvault-sidebar",
      sidebarProvider,
    );
    context.subscriptions.push(disposable);
    console.log("Webview provider registered successfully");

    detailProvider = new SnippetDetailProvider(
      context,
      storage,
      snippetService,
    );

    const detailDisposable = vscode.window.registerWebviewViewProvider(
      "snippetvault-detail",
      detailProvider,
    );
    context.subscriptions.push(detailDisposable);
    console.log("Detail view provider registered successfully");

    registerAuthCommands(
      context,
      authService,
      apiClient,
      storage,
      sidebarProvider,
    );
    registerSnippetCommands(context, snippetService, storage, sidebarProvider);
    registerEditorCommands(context, snippetService);
    registerConfigCommands(context, storage, apiClient);

    registerDetailViewCommand(context, detailProvider, sidebarProvider);
    console.log("Commands registered");

    vscode.window.showInformationMessage("SnippetVault extension activated!");
  } catch (error) {
    console.error("Error activating extension:", error);
    vscode.window.showErrorMessage(`SnippetVault activation failed: ${error}`);
  }
}

function registerDetailViewCommand(
  context: vscode.ExtensionContext,
  detailProvider: SnippetDetailProvider,
  sidebarProvider: SidebarProvider,
) {
  context.subscriptions.push(
    vscode.commands.registerCommand(
      "snippetvault.showDetail",
      (snippet: any) => {
        if (snippet) {
          detailProvider.showSnippet(snippet);
        }
      },
    ),
  );
}

export function deactivate() {}
