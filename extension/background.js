// background.js - Service Worker for SnippetVault extension

// Load configuration
try {
  importScripts('config.js');
} catch (e) {
  console.error('Failed to load config:', e);
}

const API_URL = (typeof CONFIG !== 'undefined' && CONFIG?.API_URL) || "http://localhost:3333";

console.log("SnippetVault background script loaded");
console.log("API URL:", API_URL);

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Message received:", request.action);

  if (request.action === "saveSnippet") {
    handleSaveSnippet(request.data)
      .then(() => sendResponse({ success: true }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  } else if (request.action === "getAuth") {
    chrome.storage.local.get(["snippetvault_auth"], (result) => {
      sendResponse(result.snippetvault_auth || null);
    });
    return true;
  }
});

// Handle saving snippet to backend
async function handleSaveSnippet(snippetData) {
  const auth = await getStoredAuth();

  if (!auth || !auth.accessToken) {
    throw new Error("Not authenticated");
  }

  const response = await fetch(`${API_URL}/snippets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.accessToken}`,
    },
    body: JSON.stringify(snippetData),
  });

  if (response.status === 401) {
    // Try to refresh token
    const refreshed = await refreshAccessToken(auth.refreshToken);
    if (refreshed) {
      // Retry with new token
      return handleSaveSnippet(snippetData);
    } else {
      throw new Error("Session expired");
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to save snippet");
  }

  return await response.json();
}

async function getStoredAuth() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["snippetvault_auth"], (result) => {
      resolve(result.snippetvault_auth || null);
    });
  });
}

async function refreshAccessToken(refreshToken) {
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) return null;

    const data = await response.json();

    const currentAuth = await getStoredAuth();
    const auth = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      user: currentAuth?.user,
    };

    await chrome.storage.local.set({ snippetvault_auth: auth });
    return auth;
  } catch (error) {
    console.error("Token refresh error:", error);
    return null;
  }
}

// Create context menu item for authenticated users only
async function setupContextMenu() {
  const auth = await getStoredAuth();

  if (auth && auth.accessToken) {
    chrome.contextMenus.create({
      id: "saveSnippet",
      title: "Save to SnippetVault",
      contexts: ["selection"],
    });
  }
}

// Handle context menu click
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "saveSnippet" && info.selectionText) {
    const auth = await getStoredAuth();

    if (!auth || !auth.accessToken) {
      // Show notification to log in
      chrome.notifications.create({
        type: "basic",
        iconUrl: "/images/snippetvault_icon.png",
        title: "SnippetVault",
        message: "Please log in to save snippets",
      });
      return;
    }

    try {
      const snippet = {
        title: "Quick Capture",
        description: `Captured from: ${new URL(tab.url).hostname}`,
        code: info.selectionText,
        language: "text",
        tags: ["context-menu"],
        folder: "Uncategorized",
        isFavorite: false,
      };

      await handleSaveSnippet(snippet);

      // Show success notification
      chrome.action.setBadgeText({ text: "✓", tabId: tab.id });
      chrome.action.setBadgeBackgroundColor({
        color: "#667eea",
        tabId: tab.id,
      });

      chrome.notifications.create({
        type: "basic",
        iconUrl: "/images/snippetvault_icon.png",
        title: "SnippetVault",
        message: "Snippet saved successfully!",
      });

      setTimeout(() => {
        chrome.action.setBadgeText({ text: "", tabId: tab.id });
      }, 2000);
    } catch (error) {
      console.error("Error saving snippet:", error);

      chrome.notifications.create({
        type: "basic",
        iconUrl: "/images/snippetvault_icon.png",
        title: "SnippetVault",
        message: `Error: ${error.message}`,
      });
    }
  }
});

// Listen for auth changes to update context menu
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "local" && changes.snippetvault_auth) {
    // Remove and recreate context menu
    chrome.contextMenus.removeAll(() => {
      setupContextMenu();
    });
  }
});

// Initialize extension on install
chrome.runtime.onInstalled.addListener(async () => {
  console.log("SnippetVault extension installed!");
  await setupContextMenu();
});

// Setup context menu on startup
setupContextMenu();
