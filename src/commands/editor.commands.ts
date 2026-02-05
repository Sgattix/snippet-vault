import * as vscode from "vscode";
import { SnippetApiService } from "../api/snippet.service";

export function registerEditorCommands(
  context: vscode.ExtensionContext,
  snippetService: SnippetApiService,
) {
  // Insert snippet at cursor
  context.subscriptions.push(
    vscode.commands.registerCommand(
      "snippetvault.insertSnippet",
      async (snippetArg: any) => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
          vscode.window.showErrorMessage("No active editor found");
          return;
        }

        try {
          let snippet = null;
          if (snippetArg && typeof snippetArg === "object" && snippetArg.code) {
            snippet = snippetArg;
          } else if (typeof snippetArg === "string") {
            snippet = await snippetService.getSnippet(snippetArg);
          } else if (snippetArg?.id) {
            snippet = await snippetService.getSnippet(snippetArg.id);
          }

          if (!snippet) {
            vscode.window.showErrorMessage("Snippet not found");
            return;
          }
          const position = editor.selection.active;

          await editor.edit((editBuilder) => {
            editBuilder.insert(position, snippet.code);
          });

          vscode.window.showInformationMessage("Snippet inserted!");
        } catch (error: any) {
          vscode.window.showErrorMessage(
            `Failed to insert snippet: ${error.response?.data?.message || error.message}`,
          );
        }
      },
    ),
  );
}
