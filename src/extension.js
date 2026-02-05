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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const client_1 = require("./api/client");
const auth_service_1 = require("./api/auth.service");
const snippet_service_1 = require("./api/snippet.service");
const storage_1 = require("./storage");
const sidebarProvider_1 = require("./webview/sidebarProvider");
const commands_1 = require("./commands");
const detailProvider_1 = require("./webview/detailProvider");
// Global service instances
let apiClient;
let authService;
let snippetService;
let storage;
let sidebarProvider;
let detailProvider;
async function activate(context) {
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
        storage = new storage_1.StorageManager(context);
        const backendUrl = storage.getBackendUrl();
        console.log("Backend URL:", backendUrl);
        apiClient = new client_1.ApiClient({
            baseUrl: backendUrl,
        });
        const savedTokens = storage.getTokens();
        if (savedTokens) {
            apiClient.setTokens(savedTokens);
            console.log("Tokens restored from storage");
        }
        authService = new auth_service_1.AuthApiService(apiClient);
        snippetService = new snippet_service_1.SnippetApiService(apiClient);
        console.log("Services initialized");
        sidebarProvider = new sidebarProvider_1.SidebarProvider(context, storage, snippetService, authService);
        const disposable = vscode.window.registerWebviewViewProvider("snippetvault-sidebar", sidebarProvider);
        context.subscriptions.push(disposable);
        console.log("Webview provider registered successfully");
        detailProvider = new detailProvider_1.SnippetDetailProvider(context, storage, snippetService);
        const detailDisposable = vscode.window.registerWebviewViewProvider("snippetvault-detail", detailProvider);
        context.subscriptions.push(detailDisposable);
        console.log("Detail view provider registered successfully");
        (0, commands_1.registerAuthCommands)(context, authService, apiClient, storage, sidebarProvider);
        (0, commands_1.registerSnippetCommands)(context, snippetService, storage, sidebarProvider);
        (0, commands_1.registerEditorCommands)(context, snippetService);
        (0, commands_1.registerConfigCommands)(context, storage, apiClient);
        registerDetailViewCommand(context, detailProvider, sidebarProvider);
        console.log("Commands registered");
        vscode.window.showInformationMessage("SnippetVault extension activated!");
    }
    catch (error) {
        console.error("Error activating extension:", error);
        vscode.window.showErrorMessage(`SnippetVault activation failed: ${error}`);
    }
}
function registerDetailViewCommand(context, detailProvider, sidebarProvider) {
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.showDetail", (snippet) => {
        if (snippet) {
            detailProvider.showSnippet(snippet);
        }
    }));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map