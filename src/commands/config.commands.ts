import * as vscode from "vscode";
import { ApiClient } from "../api/client";
import { StorageManager } from "../storage";

export function registerConfigCommands(
  context: vscode.ExtensionContext,
  storage: StorageManager,
  apiClient: ApiClient,
) {
  // Set backend URL
  context.subscriptions.push(
    vscode.commands.registerCommand("snippetvault.setBackendUrl", async () => {
      const url = await vscode.window.showInputBox({
        prompt: "Enter SnippetVault backend URL",
        placeHolder: "http://localhost:3000/api",
        value: storage.getBackendUrl(),
      });

      if (url) {
        await storage.setBackendUrl(url);
        // Re-initialize API client with new URL
        const newClient = new ApiClient({ baseUrl: url });
        const tokens = storage.getTokens();
        if (tokens) {
          newClient.setTokens(tokens);
        }
        vscode.window.showInformationMessage("Backend URL updated!");
      }
    }),
  );

  // Open settings
  context.subscriptions.push(
    vscode.commands.registerCommand("snippetvault.openSettings", async () => {
      vscode.commands.executeCommand(
        "workbench.action.openSettings",
        "snippetvault",
      );
    }),
  );
}
