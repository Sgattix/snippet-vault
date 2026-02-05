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
exports.registerAuthCommands = registerAuthCommands;
const vscode = __importStar(require("vscode"));
function registerAuthCommands(context, authService, apiClient, storage, sidebarProvider) {
    // Login command
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.login", async () => {
        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "SnippetVault",
            cancellable: false,
        }, async (progress) => {
            progress.report({ message: "Opening login..." });
            const email = await vscode.window.showInputBox({
                prompt: "Enter your email",
                placeHolder: "your@email.com",
            });
            if (!email) {
                return;
            }
            const password = await vscode.window.showInputBox({
                prompt: "Enter your password",
                password: true,
                placeHolder: "••••••••",
            });
            if (!password) {
                return;
            }
            const username = await vscode.window.showInputBox({
                prompt: "Enter your username (leave blank to use email)",
                placeHolder: "username",
            });
            try {
                progress.report({ message: "Signing in..." });
                const response = await authService.signIn(email, password, username || email);
                const user = response.user || {
                    email,
                    username: username || email.split("@")[0] || email,
                };
                apiClient.setTokens({
                    access_token: response.access_token,
                    refresh_token: response.refresh_token,
                });
                await storage.setTokens({
                    access_token: response.access_token,
                    refresh_token: response.refresh_token,
                });
                await storage.setUser(user);
                vscode.window.showInformationMessage(`Welcome back, ${user.username || user.email}!`);
                sidebarProvider.refresh();
            }
            catch (error) {
                const status = error?.response?.status;
                const message = error?.response?.data?.message || error?.message;
                console.error("Login failed", {
                    status,
                    message,
                    data: error?.response?.data,
                });
                vscode.window.showErrorMessage(`Login failed: ${message || "Unknown error"}`);
            }
        });
    }));
    // Signup command
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.signup", async () => {
        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "SnippetVault",
            cancellable: false,
        }, async (progress) => {
            const email = await vscode.window.showInputBox({
                prompt: "Enter your email",
                placeHolder: "your@email.com",
            });
            if (!email) {
                return;
            }
            const username = await vscode.window.showInputBox({
                prompt: "Choose a username",
                placeHolder: "username",
            });
            if (!username) {
                return;
            }
            const password = await vscode.window.showInputBox({
                prompt: "Create a password",
                password: true,
                placeHolder: "••••••••",
            });
            if (!password) {
                return;
            }
            try {
                progress.report({ message: "Creating account..." });
                const response = await authService.signUp(email, password, username);
                vscode.window.showInformationMessage("Account created! Check your email for verification code.");
                const verificationCode = await vscode.window.showInputBox({
                    prompt: "Enter the verification code from your email",
                    placeHolder: "000000",
                });
                if (verificationCode) {
                    progress.report({ message: "Verifying email..." });
                    await authService.verifyEmail(email, verificationCode);
                    const user = response.user || {
                        email,
                        username: username || email.split("@")[0] || email,
                    };
                    apiClient.setTokens({
                        access_token: response.access_token,
                        refresh_token: response.refresh_token,
                    });
                    await storage.setTokens({
                        access_token: response.access_token,
                        refresh_token: response.refresh_token,
                    });
                    await storage.setUser(user);
                    vscode.window.showInformationMessage("Email verified! Welcome to SnippetVault!");
                    sidebarProvider.refresh();
                }
            }
            catch (error) {
                const status = error?.response?.status;
                const message = error?.response?.data?.message || error?.message;
                console.error("Signup failed", {
                    status,
                    message,
                    data: error?.response?.data,
                });
                vscode.window.showErrorMessage(`Signup failed: ${message || "Unknown error"}`);
            }
        });
    }));
    // Logout command
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.logout", async () => {
        const confirm = await vscode.window.showWarningMessage("Are you sure you want to logout?", "Yes", "No");
        if (confirm === "Yes") {
            try {
                await authService.logout();
                apiClient.clearTokens();
                await storage.clearTokens();
                await storage.clearUser();
                storage.clearAllCache();
                vscode.window.showInformationMessage("Logged out successfully!");
                sidebarProvider.refresh();
            }
            catch (error) {
                vscode.window.showErrorMessage("Logout failed");
            }
        }
    }));
}
//# sourceMappingURL=auth.commands.js.map