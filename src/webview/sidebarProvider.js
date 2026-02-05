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
exports.SidebarProvider = void 0;
const vscode = __importStar(require("vscode"));
class SidebarProvider {
    context;
    storage;
    snippetService;
    authService;
    static viewType = "snippetvault-sidebar";
    view;
    snippetIndex = new Map();
    expandedFolders = new Set();
    constructor(context, storage, snippetService, authService) {
        this.context = context;
        this.storage = storage;
        this.snippetService = snippetService;
        this.authService = authService;
    }
    async resolveWebviewView(webviewView, context, token) {
        this.view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.context.extensionUri],
        };
        try {
            webviewView.webview.html = this.getHtmlForWebview(webviewView.webview);
            this.setupMessageListener();
        }
        catch (error) {
            console.error("Error resolving webview:", error);
            webviewView.webview.html = "<p>Error loading sidebar</p>";
        }
    }
    setupMessageListener() {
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
                    await vscode.commands.executeCommand("snippetvault.createFromSelection");
                    break;
                case "createFolder":
                    await vscode.commands.executeCommand("snippetvault.createFolder");
                    break;
                case "deleteSnippet":
                    await vscode.commands.executeCommand("snippetvault.deleteSnippet", message.snippetId, message.title);
                    this.handleInit();
                    break;
                case "toggleFavorite":
                    await vscode.commands.executeCommand("snippetvault.toggleFavorite", message.snippetId);
                    this.handleInit();
                    break;
                case "toggleFolder":
                    this.toggleFolderExpanded(message.folder);
                    this.updateFolderUI();
                    break;
                case "openSnippet":
                    await vscode.commands.executeCommand("snippetvault.openSnippet", this.snippetIndex.get(message.snippetId));
                    break;
                case "copySnippet":
                    await vscode.commands.executeCommand("snippetvault.copySnippetCode", this.snippetIndex.get(message.snippetId));
                    break;
                case "insertSnippet":
                    await vscode.commands.executeCommand("snippetvault.insertSnippet", this.snippetIndex.get(message.snippetId));
                    break;
                case "editSnippet":
                    await vscode.commands.executeCommand("snippetvault.showDetail", this.snippetIndex.get(message.snippetId));
                    break;
                case "moveToFolder":
                    await this.handleMoveToFolder(message.snippetId, message.folder);
                    break;
            }
        });
    }
    async handleInit() {
        try {
            console.log("[Sidebar] handleInit() called");
            const user = this.storage.getUser();
            console.log("[Sidebar] User:", user);
            const snippets = await this.getSnippets();
            console.log("[Sidebar] Fetched snippets:", snippets.length);
            const folders = await this.getFolders();
            console.log("[Sidebar] Fetched folders:", folders.length);
            console.log("[Sidebar] Sending init message with", snippets.length, "snippets");
            this.view?.webview.postMessage({
                command: "init",
                user,
                snippets,
                folders,
            });
        }
        catch (error) {
            console.error("[Sidebar] Error in handleInit:", error);
            this.view?.webview.postMessage({
                command: "init",
                user: null,
                snippets: [],
                folders: [],
            });
        }
    }
    async handleSelectSnippet(snippetId) {
        const snippet = this.snippetIndex.get(snippetId);
        if (snippet) {
            await vscode.commands.executeCommand("snippetvault.showDetail", snippet);
        }
    }
    async handleMoveToFolder(snippetId, folder) {
        try {
            await this.snippetService.moveToFolder(snippetId, folder);
            this.storage.clearSnippetsCache();
            this.storage.clearFoldersCache();
            await this.handleInit();
            vscode.window.showInformationMessage(`Snippet moved to "${folder}"!`);
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to move snippet: ${error.response?.data?.message || error.message}`);
        }
    }
    async getSnippets() {
        try {
            console.log("[Sidebar] getSnippets() called");
            const cached = this.storage.getSnippetsCache();
            console.log("[Sidebar] Cached snippets:", cached.length);
            if (cached.length > 0) {
                console.log("[Sidebar] Using cached snippets");
                this.updateSnippetIndex(cached);
                return cached;
            }
            console.log("[Sidebar] Fetching snippets from API...");
            const snippets = await this.snippetService.getSnippets({
                limit: 50,
            });
            console.log("[Sidebar] Got snippets from API:", snippets.length);
            this.updateSnippetIndex(snippets);
            this.storage.setSnippetsCache(snippets);
            return snippets;
        }
        catch (error) {
            console.error("[Sidebar] Error fetching snippets:", error);
            return [];
        }
    }
    updateSnippetIndex(snippets) {
        this.snippetIndex.clear();
        snippets.forEach((snippet) => {
            if (snippet?.id) {
                this.snippetIndex.set(snippet.id, snippet);
            }
        });
    }
    async getFolders() {
        try {
            const cached = this.storage.getFoldersCache();
            if (cached.length > 0) {
                return cached;
            }
            const folders = await this.snippetService.getFolders();
            this.storage.setFoldersCache(folders);
            return folders;
        }
        catch (error) {
            console.error("Error fetching folders:", error);
            return [];
        }
    }
    toggleFolderExpanded(folder) {
        if (this.expandedFolders.has(folder)) {
            this.expandedFolders.delete(folder);
        }
        else {
            this.expandedFolders.add(folder);
        }
    }
    updateFolderUI() {
        this.handleInit();
    }
    setSearchResults(results) {
        // Search functionality removed - use folder navigation instead
    }
    refresh() {
        this.storage.clearAllCache();
        this.expandedFolders.clear();
        this.handleInit();
    }
    getHtmlForWebview(webview) {
        return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>SnippetVault</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: var(--vscode-foreground);
          background-color: var(--vscode-sidebarBackground);
          padding: 10px;
          font-size: 13px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid var(--vscode-sidebarSectionHeader-border);
        }

        .header h1 {
          font-size: 16px;
          font-weight: 600;
        }

        .auth-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 12px;
          padding: 10px;
          background-color: var(--vscode-editorWidget-background);
          border: 1px solid var(--vscode-sidebarSectionHeader-border);
          border-radius: 4px;
        }

        .auth-section button {
          padding: 6px;
          background-color: var(--vscode-button-background);
          color: var(--vscode-button-foreground);
          border: none;
          border-radius: 3px;
          cursor: pointer;
          font-size: 12px;
        }

        .auth-section button:hover {
          background-color: var(--vscode-button-hoverBackground);
        }

        .user-info {
          padding: 8px;
          background-color: var(--vscode-list-hoverBackground);
          border-radius: 3px;
          font-size: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .toolbar {
          display: flex;
          gap: 4px;
          margin-bottom: 10px;
        }

        .toolbar button {
          flex: 1;
          padding: 5px;
          background-color: var(--vscode-button-background);
          color: var(--vscode-button-foreground);
          border: none;
          border-radius: 3px;
          cursor: pointer;
          font-size: 11px;
        }

        .toolbar button:hover {
          background-color: var(--vscode-button-hoverBackground);
        }

        .explorer {
          flex: 1;
          overflow-y: auto;
        }

        .section-header {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--vscode-sidebarSectionHeader-foreground);
          padding: 8px 6px;
          margin-top: 8px;
          margin-bottom: 4px;
          border-bottom: 1px solid var(--vscode-sidebarSectionHeader-border);
        }

        .folder-item {
          display: flex;
          align-items: center;
          padding: 6px 4px;
          cursor: pointer;
          user-select: none;
          border-radius: 3px;
          margin: 2px 0;
        }

        .folder-item:hover {
          background-color: var(--vscode-list-hoverBackground);
        }

        .folder-item.drag-over {
          background-color: var(--vscode-list-activeSelectionBackground);
          border: 2px dashed var(--vscode-accentForeground);
        }

        .folder-toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          cursor: pointer;
          font-size: 10px;
          margin-right: 4px;
        }

        .folder-toggle.expanded {
          transform: rotate(90deg);
        }

        .folder-name {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .snippet-tree {
          margin-left: 8px;
        }

        .snippet-item {
          display: flex;
          align-items: center;
          padding: 5px 6px;
          margin: 2px 0;
          background-color: var(--vscode-list-inactiveSelectionBackground);
          border-left: 3px solid var(--vscode-accentForeground);
          border-radius: 3px;
          cursor: move;
          user-select: none;
          gap: 6px;
        }

        .snippet-item:hover {
          background-color: var(--vscode-list-hoverBackground);
        }

        .snippet-icon {
          font-size: 11px;
        }

        .snippet-content {
          flex: 1;
          min-width: 0;
        }

        .snippet-title {
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .snippet-title.favorite {
          color: var(--vscode-notificationCenterHeader-foreground);
        }

        .snippet-lang {
          font-size: 10px;
          color: var(--vscode-descriptionForeground);
          margin-top: 2px;
        }

        .snippet-actions {
          display: none;
          gap: 3px;
          flex-shrink: 0;
        }

        .snippet-item:hover .snippet-actions {
          display: flex;
        }

        .snippet-action-btn {
          padding: 2px 5px;
          font-size: 9px;
          background-color: var(--vscode-commandPalette-background);
          color: var(--vscode-foreground);
          border: 1px solid var(--vscode-commandPalette-border);
          border-radius: 2px;
          cursor: pointer;
          white-space: nowrap;
        }

        .snippet-action-btn:hover {
          background-color: var(--vscode-button-background);
        }

        .snippet-action-btn.danger:hover {
          background-color: var(--vscode-inputValidation-errorBorder);
        }

        .empty-state {
          padding: 20px;
          text-align: center;
          color: var(--vscode-descriptionForeground);
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>SnippetVault</h1>
      </div>

      <div id="authSection" class="auth-section"></div>
      <div id="contentSection" style="display: none;">
        <div class="toolbar">
          <button onclick="newSnippet()">➕ New</button>
          <button onclick="newFolder()">📁 Folder</button>
          <button onclick="refreshData()">🔄 Refresh</button>
        </div>
        <div class="explorer" id="explorer"></div>
      </div>

      <script>
        const vscode = acquireVsCodeApi();
        let allSnippets = [];
        let allFolders = [];
        let expandedFolders = new Set();

        function init(data) {
          const authSection = document.getElementById('authSection');
          const contentSection = document.getElementById('contentSection');

          if (!data.user) {
            authSection.innerHTML = '<button onclick="sendCommand(\\'login\\')">Login</button><button onclick="sendCommand(\\'signup\\')">Sign Up</button>';
            contentSection.style.display = 'none';
          } else {
            authSection.innerHTML = '<div class="user-info"><span>👤 ' + (data.user.username || data.user.email) + '</span><button style="padding: 4px 8px; font-size: 11px;" onclick="sendCommand(\\'logout\\')">Logout</button></div>';
            contentSection.style.display = 'block';
            allSnippets = data.snippets || [];
            allFolders = data.folders || [];
            renderExplorer();
          }
        }

        function renderExplorer() {
          const explorer = document.getElementById('explorer');
          let html = '';

          const snippetsByFolder = {};
          const unfolderSnippets = [];

          allSnippets.forEach(snippet => {
            if (snippet.folder) {
              if (!snippetsByFolder[snippet.folder]) snippetsByFolder[snippet.folder] = [];
              snippetsByFolder[snippet.folder].push(snippet);
            } else {
              unfolderSnippets.push(snippet);
            }
          });

          if (allFolders.length > 0) {
            html += '<div class="section-header">Folders</div>';
            allFolders.forEach(folder => {
              const isExpanded = expandedFolders.has(folder);
              const folderSnippets = snippetsByFolder[folder] || [];
              html += '<div class="folder-item" data-folder="' + escapeHtml(folder) + '" ondragover="handleDragOver(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, \'' + escapeHtml(folder) + '\')\u003e<div class="folder-toggle ' + (isExpanded ? 'expanded' : '') + '" onclick="toggleFolder(\'' + folder + '\')\u003e▶</div><div class="folder-name">📁 ' + escapeHtml(folder) + ' (' + folderSnippets.length + ')</div></div>';
              if (isExpanded) {
                html += '<div class="snippet-tree">';
                folderSnippets.forEach(snippet => {
                  html += renderSnippetItem(snippet);
                });
                html += '</div>';
              }
            });
          }

          if (unfolderSnippets.length > 0) {
            if (allFolders.length > 0) html += '<div class="section-header">Snippets</div>';
            unfolderSnippets.forEach(snippet => {
              html += renderSnippetItem(snippet);
            });
          }

          if (allSnippets.length === 0) {
            html += '<div class="empty-state">No snippets yet. Create one to get started!</div>';
          }

          explorer.innerHTML = html;
        }

        function renderSnippetItem(snippet) {
          const isFav = snippet.isFavourite ? 'favorite' : '';
          const star = snippet.isFavourite ? '★' : '';
          return '<div class="snippet-item" onclick="selectSnippet(\\'' + snippet.id + '\\')">' +
            '<div class="snippet-icon">📄</div>' +
            '<div class="snippet-content">' +
            '<div class="snippet-title ' + isFav + '">' + escapeHtml(snippet.title) + ' ' + star + '</div>' +
            '<div class="snippet-lang">' + escapeHtml(snippet.language || 'text') + '</div>' +
            '</div>' +
            '<div class="snippet-actions">' +
            '<button class="snippet-action-btn" onclick="editSnippet(event, \\'' + snippet.id + '\\')">Edit</button>' +
            '<button class="snippet-action-btn" onclick="openSnippet(event, \\'' + snippet.id + '\\')">Open</button>' +
            '<button class="snippet-action-btn" onclick="copySnippet(event, \\'' + snippet.id + '\\')">Copy</button>' +
            '<button class="snippet-action-btn" onclick="insertSnippet(event, \\'' + snippet.id + '\\')">Insert</button>' +
            '<button class="snippet-action-btn" onclick="toggleFav(event, \\'' + snippet.id + '\\')">⭐</button>' +
            '<button class="snippet-action-btn danger" onclick="deleteSnippet(event, \\'' + snippet.id + '\\', \\'' + escapeHtml(snippet.title) + '\\')">Delete</button>' +
            '</div></div>';
        }

        function escapeHtml(text) {
          const map = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'};
          return String(text).replace(/[&<>"']/g, m => map[m]);
        }

        function selectSnippet(snippetId) { sendCommand('selectSnippet', {snippetId}); }
        function toggleFolder(folder) { 
          if (expandedFolders.has(folder)) {
            expandedFolders.delete(folder);
          } else {
            expandedFolders.add(folder);
          }
          renderExplorer(); 
        }
        function editSnippet(e, snippetId) { e.stopPropagation(); sendCommand('editSnippet', {snippetId}); }
        function openSnippet(e, snippetId) { e.stopPropagation(); sendCommand('openSnippet', {snippetId}); }
        function copySnippet(e, snippetId) { e.stopPropagation(); sendCommand('copySnippet', {snippetId}); }
        function insertSnippet(e, snippetId) { e.stopPropagation(); sendCommand('insertSnippet', {snippetId}); }
        function toggleFav(e, snippetId) { e.stopPropagation(); sendCommand('toggleFavorite', {snippetId}); }
        function deleteSnippet(e, snippetId, title) { e.stopPropagation(); sendCommand('deleteSnippet', {snippetId, title}); }
        function newSnippet() { sendCommand('createSnippet'); }
        function newFolder() { sendCommand('createFolder'); }
        function refreshData() { sendCommand('refreshData'); }

        function sendCommand(command, data = {}) {
          vscode.postMessage({command, ...data});
        }

        let draggedSnippetId = null;

        function handleDragStart(event, snippetId) {
          draggedSnippetId = snippetId;
          event.dataTransfer.effectAllowed = 'move';
        }

        function handleDragOver(event) {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          event.currentTarget.classList.add('drag-over');
        }

        function handleDragLeave(event) {
          event.currentTarget.classList.remove('drag-over');
        }

        function handleDrop(event, targetFolder) {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.classList.remove('drag-over');
          
          if (draggedSnippetId) {
            sendCommand('moveToFolder', { snippetId: draggedSnippetId, folder: targetFolder });
            draggedSnippetId = null;
          }
        }

        window.addEventListener('message', event => {
          if (event.data.command === 'init') {
            init(event.data);
          }
        });

        sendCommand('init');
      </script>
    </body>
    </html>`;
    }
}
exports.SidebarProvider = SidebarProvider;
//# sourceMappingURL=sidebarProvider.js.map