"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSnippetCommands = registerSnippetCommands;
const vscode = __importStar(require("vscode"));
const createSnippetResolver = (snippetService) => {
    return async (snippetArg) => {
        if (!snippetArg)
            return null;
        if (typeof snippetArg === "string") {
            return await snippetService.getSnippet(snippetArg);
        }
        if (snippetArg.code)
            return snippetArg;
        if (snippetArg.id) {
            return await snippetService.getSnippet(snippetArg.id);
        }
        return null;
    };
};
function registerSnippetCommands(context, snippetService, storage, sidebarProvider) {
    const resolveSnippetFromArg = createSnippetResolver(snippetService);
    // Create snippet from selection
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.createFromSelection", async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage("No active editor found");
            return;
        }
        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);
        if (!selectedText) {
            vscode.window.showErrorMessage("No text selected");
            return;
        }
        const title = await vscode.window.showInputBox({
            prompt: "Snippet title",
            placeHolder: "My Code Snippet",
        });
        if (!title) {
            return;
        }
        const description = await vscode.window.showInputBox({
            prompt: "Snippet description (optional)",
            placeHolder: "What does this snippet do?",
        });
        const language = editor.document.languageId || "text";
        try {
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "SnippetVault",
                cancellable: false,
            }, async (progress) => {
                progress.report({ message: "Creating snippet..." });
                const snippet = await snippetService.createSnippet({
                    title,
                    description: description || undefined,
                    code: selectedText,
                    language,
                });
                storage.clearSnippetsCache();
                vscode.window.showInformationMessage(`Snippet "${title}" created!`);
                sidebarProvider.refresh();
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to create snippet: ${error.response?.data?.message || error.message}`);
        }
    }));
    // Open snippet in editor
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.openSnippet", async (snippetArg) => {
        try {
            const snippet = await resolveSnippetFromArg(snippetArg);
            if (!snippet) {
                vscode.window.showErrorMessage("Snippet not found");
                return;
            }
            const doc = await vscode.workspace.openTextDocument({
                language: snippet.language,
                content: snippet.code,
            });
            await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to open snippet: ${error.response?.data?.message || error.message}`);
        }
    }));
    // Copy snippet to clipboard
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.copySnippetCode", async (snippetArg) => {
        try {
            const snippet = await resolveSnippetFromArg(snippetArg);
            if (!snippet) {
                vscode.window.showErrorMessage("Snippet not found");
                return;
            }
            await vscode.env.clipboard.writeText(snippet.code);
            vscode.window.showInformationMessage("Snippet copied to clipboard!");
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to copy snippet: ${error.response?.data?.message || error.message}`);
        }
    }));
    // Delete snippet
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.deleteSnippet", async (snippetId, snippetTitle) => {
        const confirm = await vscode.window.showWarningMessage(`Delete snippet "${snippetTitle}"?`, "Yes", "No");
        if (confirm === "Yes") {
            try {
                await snippetService.deleteSnippet(snippetId);
                storage.clearSnippetsCache();
                vscode.window.showInformationMessage("Snippet deleted!");
                sidebarProvider.refresh();
            }
            catch (error) {
                vscode.window.showErrorMessage(`Failed to delete snippet: ${error.response?.data?.message || error.message}`);
            }
        }
    }));
    // Toggle favorite
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.toggleFavorite", async (snippetId) => {
        try {
            await snippetService.toggleFavorite(snippetId);
            storage.clearSnippetsCache();
            sidebarProvider.refresh();
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to toggle favorite: ${error.response?.data?.message || error.message}`);
        }
    }));
    // Search snippets
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.searchSnippets", async () => {
        const query = await vscode.window.showInputBox({
            prompt: "Search snippets",
            placeHolder: "Enter search term or language",
        });
        if (!query) {
            return;
        }
        try {
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "SnippetVault",
                cancellable: false,
            }, async (progress) => {
                progress.report({ message: "Searching..." });
                const results = await snippetService.getSnippets({
                    search: query,
                });
                sidebarProvider.setSearchResults(results);
                sidebarProvider.refresh();
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`Search failed: ${error.response?.data?.message || error.message}`);
        }
    }));
    // Create folder
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.createFolder", async () => {
        const folderName = await vscode.window.showInputBox({
            prompt: "Enter folder name",
            placeHolder: "My Folder",
        });
        if (!folderName) {
            return;
        }
        try {
            await snippetService.createFolder(folderName);
            storage.clearFoldersCache();
            vscode.window.showInformationMessage(`Folder "${folderName}" created!`);
            sidebarProvider.refresh();
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to create folder: ${error.response?.data?.message || error.message}`);
        }
    }));
    // Export snippets
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.exportSnippets", async () => {
        const format = await vscode.window.showQuickPick(["JSON", "Markdown"], {
            placeHolder: "Choose export format",
        });
        if (!format) {
            return;
        }
        try {
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "SnippetVault",
                cancellable: false,
            }, async (progress) => {
                progress.report({ message: "Exporting..." });
                const data = await snippetService.exportSnippets(undefined, format.toLowerCase());
                const fileName = `snippetvault-export-${Date.now()}.${format === "JSON" ? "json" : "md"}`;
                const doc = await vscode.workspace.openTextDocument({
                    language: format === "JSON" ? "json" : "markdown",
                    content: JSON.stringify(data, null, 2),
                });
                await vscode.window.showTextDocument(doc);
                vscode.window.showInformationMessage("Snippets exported!");
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`Export failed: ${error.response?.data?.message || error.message}`);
        }
    }));
}
//# sourceMappingURL=snippet.commands.js.map