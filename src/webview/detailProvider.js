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
exports.SnippetDetailProvider = void 0;
const vscode = __importStar(require("vscode"));
class SnippetDetailProvider {
    context;
    storage;
    snippetService;
    static viewType = "snippetvault-detail";
    view;
    currentSnippet;
    constructor(context, storage, snippetService) {
        this.context = context;
        this.storage = storage;
        this.snippetService = snippetService;
    }
    async resolveWebviewView(webviewView, context, token) {
        this.view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.context.extensionUri],
        };
        try {
            webviewView.webview.html = this.getEmptyHtml();
            this.setupMessageListener();
        }
        catch (error) {
            console.error("Error resolving detail view:", error);
            webviewView.webview.html = "<p>Error loading detail view</p>";
        }
    }
    setupMessageListener() {
        if (!this.view)
            return;
        this.view.webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case "openSnippet":
                    await vscode.commands.executeCommand("snippetvault.openSnippet", this.currentSnippet);
                    break;
                case "copySnippet":
                    await vscode.commands.executeCommand("snippetvault.copySnippetCode", this.currentSnippet);
                    break;
                case "insertSnippet":
                    await vscode.commands.executeCommand("snippetvault.insertSnippet", this.currentSnippet);
                    break;
                case "deleteSnippet":
                    await vscode.commands.executeCommand("snippetvault.deleteSnippet", this.currentSnippet?.id, this.currentSnippet?.title);
                    this.showEmpty();
                    break;
                case "toggleFavorite":
                    await vscode.commands.executeCommand("snippetvault.toggleFavorite", this.currentSnippet?.id);
                    if (this.currentSnippet) {
                        this.currentSnippet.isFavourite = !this.currentSnippet.isFavourite;
                        this.showSnippet(this.currentSnippet);
                    }
                    break;
                case "viewOnWeb":
                    const snippetUrl = `https://snippetvault.sgattix.online/snippets/${this.currentSnippet?.id}`;
                    vscode.env.openExternal(vscode.Uri.parse(snippetUrl));
                    break;
            }
        });
    }
    showSnippet(snippet) {
        this.currentSnippet = snippet;
        if (!this.view)
            return;
        this.view.webview.html = this.getSnippetHtml(snippet);
    }
    showEmpty() {
        this.currentSnippet = undefined;
        if (!this.view)
            return;
        this.view.webview.html = this.getEmptyHtml();
    }
    getEmptyHtml() {
        return `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Snippet Details</title>
        <style>${this.getStyles()}</style>
      </head>
      <body>
        <div class="empty-state">
          <p>📋 Select a snippet to view details</p>
        </div>
      </body>
      </html>`;
    }
    getSnippetHtml(snippet) {
        const createdDate = snippet.createdAt
            ? new Date(snippet.createdAt).toLocaleDateString()
            : "Unknown";
        const updatedDate = snippet.updatedAt
            ? new Date(snippet.updatedAt).toLocaleDateString()
            : "Unknown";
        return `<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${snippet.title}</title>
        <style>${this.getStyles()}</style>
      </head>
      <body>
        <div class="detail-container">
          <div class="header-section">
            <div class="title-row">
              <h1>${this.escapeHtml(snippet.title)}</h1>
              <span class="favorite-badge ${snippet.isFavourite ? "active" : ""}" id="favoriteBtn">★</span>
            </div>
            
            ${snippet.description ? `<p class="description">${this.escapeHtml(snippet.description)}</p>` : ""}
            
            <div class="metadata">
              <span class="language-tag">${this.escapeHtml(snippet.language || "text")}</span>
              <span class="date-info">Created: ${createdDate}</span>
              <span class="date-info">Updated: ${updatedDate}</span>
            </div>
          </div>

          <div class="code-section">
            <div class="code-header">
              <span class="code-label">Code</span>
              <button class="copy-btn" id="copyBtn">📋 Copy</button>
            </div>
            <pre class="code-block"><code>${this.escapeHtml(snippet.code)}</code></pre>
          </div>

          <div class="actions">
            <button class="action-btn primary" id="openBtn">📄 Open in Editor</button>
            <button class="action-btn" id="insertBtn">➕ Insert at Cursor</button>
            <button class="action-btn" id="webBtn">🌐 View on Web</button>
            <button class="action-btn danger" id="deleteBtn">🗑️ Delete</button>
          </div>
        </div>

        <script>
          const vscode = acquireVsCodeApi();

          document.getElementById('openBtn')?.addEventListener('click', () => {
            vscode.postMessage({ command: 'openSnippet' });
          });

          document.getElementById('copyBtn')?.addEventListener('click', () => {
            vscode.postMessage({ command: 'copySnippet' });
          });

          document.getElementById('insertBtn')?.addEventListener('click', () => {
            vscode.postMessage({ command: 'insertSnippet' });
          });

          document.getElementById('webBtn')?.addEventListener('click', () => {
            vscode.postMessage({ command: 'viewOnWeb' });
          });

          document.getElementById('deleteBtn')?.addEventListener('click', () => {
            vscode.postMessage({ command: 'deleteSnippet' });
          });

          document.getElementById('favoriteBtn')?.addEventListener('click', () => {
            vscode.postMessage({ command: 'toggleFavorite' });
          });
        </script>
      </body>
      </html>`;
    }
    getStyles() {
        return `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
        color: var(--vscode-foreground);
        background-color: var(--vscode-editor-background);
        padding: 15px;
      }

      .empty-state {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 200px;
        color: var(--vscode-descriptionForeground);
        font-size: 14px;
      }

      .detail-container {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .header-section {
        padding: 15px;
        background-color: var(--vscode-sidebarBackground);
        border-radius: 6px;
        border: 1px solid var(--vscode-sidebarSectionHeader-border);
      }

      .title-row {
        display: flex;
        justify-content: space-between;
        align-items: start;
        margin-bottom: 10px;
      }

      h1 {
        font-size: 20px;
        font-weight: 600;
        word-break: break-word;
        flex: 1;
      }

      .favorite-badge {
        font-size: 20px;
        cursor: pointer;
        opacity: 0.4;
        transition: opacity 0.2s;
      }

      .favorite-badge.active {
        opacity: 1;
      }

      .favorite-badge:hover {
        opacity: 0.6;
      }

      .description {
        font-size: 13px;
        color: var(--vscode-descriptionForeground);
        margin-bottom: 10px;
        line-height: 1.5;
      }

      .metadata {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        font-size: 12px;
      }

      .language-tag {
        background-color: var(--vscode-button-background);
        color: var(--vscode-button-foreground);
        padding: 4px 8px;
        border-radius: 12px;
      }

      .date-info {
        color: var(--vscode-descriptionForeground);
      }

      .code-section {
        padding: 15px;
        background-color: var(--vscode-sidebarBackground);
        border-radius: 6px;
        border: 1px solid var(--vscode-sidebarSectionHeader-border);
      }

      .code-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }

      .code-label {
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        color: var(--vscode-sidebarSectionHeader-foreground);
      }

      .copy-btn {
        padding: 4px 8px;
        background-color: var(--vscode-button-background);
        color: var(--vscode-button-foreground);
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
      }

      .copy-btn:hover {
        background-color: var(--vscode-button-hoverBackground);
      }

      .code-block {
        background-color: var(--vscode-editor-background);
        padding: 10px;
        border-radius: 4px;
        overflow-x: auto;
        border: 1px solid var(--vscode-input-border);
      }

      code {
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Courier New', monospace;
        font-size: 12px;
        line-height: 1.5;
        color: var(--vscode-editor-foreground);
      }

      .actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }

      .action-btn {
        padding: 8px 12px;
        background-color: var(--vscode-button-background);
        color: var(--vscode-button-foreground);
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 13px;
        transition: background-color 0.2s;
      }

      .action-btn:hover {
        background-color: var(--vscode-button-hoverBackground);
      }

      .action-btn.primary {
        grid-column: 1 / -1;
      }

      .action-btn.danger:hover {
        background-color: var(--vscode-inputValidation-errorBorder);
      }
    `;
    }
    escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}
exports.SnippetDetailProvider = SnippetDetailProvider;
//# sourceMappingURL=detailProvider.js.map