# SnippetVault

SnippetVault is a professional snippet manager for VS Code. Save, organize, and search your reusable code snippets directly from the editor, with sync support for your SnippetVault backend.

## Features

- Browse and search your snippet library in a dedicated sidebar
- Create snippets from the current editor selection
- Organize snippets into folders and move them with drag-and-drop
- Favorite snippets for quick access
- Copy or insert snippet code into the active editor
- Version history and conflict-safe sync (when supported by your backend)

## Requirements

- A running SnippetVault backend
- A SnippetVault account

## Configuration

This extension contributes the following settings:

- `snippetvault.backendUrl`: Backend API URL (default: https://snippet-api.sgattix.online)
- `snippetvault.autoSync`: Automatically sync snippets in the background
- `snippetvault.syncInterval`: Sync interval in milliseconds (default: 300000)

## Commands

- SnippetVault: Login
- SnippetVault: Sign Up
- SnippetVault: Logout
- SnippetVault: Create Snippet from Selection
- SnippetVault: Search Snippets
- SnippetVault: Open Snippet
- SnippetVault: Insert Snippet
- SnippetVault: Copy Snippet Code
- SnippetVault: Toggle Favorite
- SnippetVault: Delete Snippet
- SnippetVault: Create Folder
- SnippetVault: Export Snippets
- SnippetVault: Set Backend URL
- SnippetVault: Open Settings

## Known Issues

- None reported.

## Release Notes

### 0.0.1

- Initial preview release.
