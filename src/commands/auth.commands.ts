import * as vscode from "vscode";
import { AuthApiService } from "../api/auth.service";
import { ApiClient } from "../api/client";
import { StorageManager } from "../storage";
import { SidebarProvider } from "../webview/sidebarProvider";

export function registerAuthCommands(
  context: vscode.ExtensionContext,
  authService: AuthApiService,
  apiClient: ApiClient,
  storage: StorageManager,
  sidebarProvider: SidebarProvider,
) {
  // Login command
  context.subscriptions.push(
    vscode.commands.registerCommand("snippetvault.login", async () => {
      vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: "SnippetVault",
          cancellable: false,
        },
        async (progress) => {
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
            const response = await authService.signIn(
              email,
              password,
              username || email,
            );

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

            vscode.window.showInformationMessage(
              `Welcome back, ${user.username || user.email}!`,
            );

            sidebarProvider.refresh();
          } catch (error: any) {
            const status = error?.response?.status;
            const message = error?.response?.data?.message || error?.message;
            console.error("Login failed", {
              status,
              message,
              data: error?.response?.data,
            });
            vscode.window.showErrorMessage(
              `Login failed: ${message || "Unknown error"}`,
            );
          }
        },
      );
    }),
  );

  // Signup command
  context.subscriptions.push(
    vscode.commands.registerCommand("snippetvault.signup", async () => {
      vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: "SnippetVault",
          cancellable: false,
        },
        async (progress) => {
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
            const response = await authService.signUp(
              email,
              password,
              username,
            );

            vscode.window.showInformationMessage(
              "Account created! Check your email for verification code.",
            );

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

              vscode.window.showInformationMessage(
                "Email verified! Welcome to SnippetVault!",
              );
              sidebarProvider.refresh();
            }
          } catch (error: any) {
            const status = error?.response?.status;
            const message = error?.response?.data?.message || error?.message;
            console.error("Signup failed", {
              status,
              message,
              data: error?.response?.data,
            });
            vscode.window.showErrorMessage(
              `Signup failed: ${message || "Unknown error"}`,
            );
          }
        },
      );
    }),
  );

  // Logout command
  context.subscriptions.push(
    vscode.commands.registerCommand("snippetvault.logout", async () => {
      const confirm = await vscode.window.showWarningMessage(
        "Are you sure you want to logout?",
        "Yes",
        "No",
      );

      if (confirm === "Yes") {
        try {
          await authService.logout();
          apiClient.clearTokens();
          await storage.clearTokens();
          await storage.clearUser();
          storage.clearAllCache();
          vscode.window.showInformationMessage("Logged out successfully!");
          sidebarProvider.refresh();
        } catch (error) {
          vscode.window.showErrorMessage("Logout failed");
        }
      }
    }),
  );
}
