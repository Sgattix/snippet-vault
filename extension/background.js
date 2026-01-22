// background.js - Service Worker for SnippetVault extension

console.log("SnippetVault background script loaded");

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Message received:", request.action);

  if (request.action === "saveSnippet") {
    console.log("Saving snippet:", request.data);
    saveSnippet(request.data);
    sendResponse({ success: true });
  } else if (request.action === "getSnippets") {
    console.log("Getting snippets");
    getSnippets().then((snippets) => {
      console.log("Snippets retrieved:", snippets);
      sendResponse({ snippets: snippets });
    });
    return true; // Keep channel open for async response
  } else if (request.action === "deleteSnippet") {
    console.log("Deleting snippet:", request.id);
    deleteSnippet(request.id);
    sendResponse({ success: true });
  } else if (request.action === "updateSnippet") {
    console.log("Updating snippet:", request.data);
    updateSnippet(request.data);
    sendResponse({ success: true });
  }
});

// Store snippet in Chrome storage
function saveSnippet(snippetData) {
  console.log("saveSnippet called with:", snippetData);

  chrome.storage.local.get(["snippetvault_snippets"], (result) => {
    console.log("Current storage result:", result);

    const snippets = result.snippetvault_snippets || [];
    console.log("Current snippets count:", snippets.length);

    snippets.push(snippetData);
    console.log("New snippets count:", snippets.length);

    chrome.storage.local.set({ snippetvault_snippets: snippets }, () => {
      console.log("Snippet saved to extension storage successfully");

      // Send message to all tabs to sync to localStorage (if they're the Vercel site)
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach((tab) => {
          chrome.tabs
            .sendMessage(tab.id, {
              action: "saveSnippetToLocalStorage",
              data: snippetData,
            })
            .catch(() => {
              // Ignore errors if content script not loaded
            });
        });
      });
    });
  });
}

// Retrieve all snippets
function getSnippets() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["snippetvault_snippets"], (result) => {
      console.log("getSnippets storage result:", result);
      const snippets = result.snippetvault_snippets || [];
      console.log("Returning snippets:", snippets);
      resolve(snippets);
    });
  });
}

// Delete a snippet by ID
function deleteSnippet(id) {
  chrome.storage.local.get(["snippetvault_snippets"], (result) => {
    const snippets = result.snippetvault_snippets || [];
    const filteredSnippets = snippets.filter((snippet) => snippet.id !== id);
    chrome.storage.local.set({ snippetvault_snippets: filteredSnippets });
  });
}

// Update a snippet
function updateSnippet(snippetData) {
  chrome.storage.local.get(["snippetvault_snippets"], (result) => {
    const snippets = result.snippetvault_snippets || [];
    const index = snippets.findIndex((s) => s.id === snippetData.id);
    if (index !== -1) {
      snippets[index] = { ...snippets[index], ...snippetData };
      chrome.storage.local.set({ snippetvault_snippets: snippets });
    }
  });
}

// Create context menu item
chrome.contextMenus.create({
  id: "saveSnippet",
  title: "Save as Snippet",
  contexts: ["selection"],
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "saveSnippet" && info.selectionText) {
    const snippet = {
      id: Date.now(),
      title: "New Snippet",
      description: "Captured from: " + new URL(tab.url).hostname,
      code: info.selectionText,
      language: "text",
      tags: ["context-menu"],
      category: "Web Snippets",
      sourceUrl: tab.url,
      createdAt: new Date().toISOString(),
      isFavorite: false,
    };

    // Save to extension storage
    await saveSnippetPromise(snippet);

    // Try to sync to Vercel site if open
    const allTabs = await chrome.tabs.query({});
    const vercelTab = allTabs.find(
      (t) =>
        t.url.includes("snippet-vault-deploy") ||
        t.url.includes("localhost:3000")
    );

    if (vercelTab) {
      // Vercel site is open, sync immediately
      chrome.tabs
        .sendMessage(vercelTab.id, {
          action: "saveSnippetToLocalStorage",
          data: snippet,
        })
        .catch(() => {
          console.log("Could not sync to Vercel site");
        });
    }

    // Show badge notification
    chrome.action.setBadgeText({ text: "✓", tabId: tab.id });
    chrome.action.setBadgeBackgroundColor({ color: "#667eea", tabId: tab.id });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: "", tabId: tab.id });
    }, 2000);
  }
});

// Helper function to save snippet (promisified)
function saveSnippetPromise(snippetData) {
  return new Promise((resolve) => {
    saveSnippet(snippetData);
    resolve();
  });
}

// Initialize extension on install
chrome.runtime.onInstalled.addListener(() => {
  console.log("SnippetVault extension installed!");
});
