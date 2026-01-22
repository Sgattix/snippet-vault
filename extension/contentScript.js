// contentScript.js - Main content script for SnippetManager extension

const VERCEL_DOMAIN =
  "snippet-vault-deploy-poy5d7jrn-sgattixs-projects.vercel.app";
const STORAGE_KEY = "snippetvault_snippets";

console.log("SnippetVault content script loaded on:", window.location.hostname);

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Content script received message:", request.action);

  if (request.action === "saveSnippetToLocalStorage") {
    // Save snippet to window.localStorage if on Vercel site
    if (isVercelSite()) {
      console.log("Saving to Vercel site localStorage:", request.data);
      saveToLocalStorage(request.data);
      sendResponse({ success: true, location: "localStorage" });
    } else {
      console.log("Not on Vercel site, skipping localStorage save");
      sendResponse({ success: true, location: "skipped" });
    }
  } else if (request.action === "syncFromExtensionStorage") {
    // Sync from extension storage to localStorage on Vercel site
    if (isVercelSite()) {
      console.log("Syncing from extension storage to localStorage");
      syncFromExtensionStorage();
      sendResponse({ success: true });
    } else {
      sendResponse({ success: false });
    }
  }
});

// Check if current page is the Vercel site
function isVercelSite() {
  return (
    window.location.hostname === VERCEL_DOMAIN ||
    window.location.hostname.includes("localhost:3000")
  );
}

// Save snippet to window.localStorage
function saveToLocalStorage(snippetData) {
  try {
    const snippets = getSnippetsFromLocalStorage();
    snippets.push(snippetData);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
    console.log(
      "Snippet saved to localStorage. Total snippets:",
      snippets.length
    );
  } catch (error) {
    console.error("Error saving to localStorage:", error);
  }
}

// Get snippets from window.localStorage
function getSnippetsFromLocalStorage() {
  try {
    const data = window.localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return [];
  }
}

// Sync snippets from extension storage to localStorage
function syncFromExtensionStorage() {
  chrome.runtime.sendMessage({ action: "getSnippets" }, (response) => {
    if (response && response.snippets) {
      console.log(
        "Syncing",
        response.snippets.length,
        "snippets to localStorage"
      );
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(response.snippets)
      );
    }
  });
}

// When page loads, sync snippets if on Vercel site
window.addEventListener("load", () => {
  if (isVercelSite()) {
    console.log("Page is Vercel site, syncing snippets");
    syncFromExtensionStorage();
  }

  // Create a toolbar for snippet capture
  createSnippetToolbar();
});

// Function to create floating toolbar for snippet capture
function createSnippetToolbar() {
  const toolbar = document.createElement("div");
  toolbar.id = "snippetvault-toolbar";
  toolbar.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        padding: 10px 15px;
        border-radius: 50px;
        border: none;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        transition: all 0.2s ease;
    `;
  toolbar.textContent = "📌 Save Selection";
  toolbar.title = "Save selected text as snippet";

  toolbar.addEventListener("mouseenter", () => {
    toolbar.style.background = "#764ba2";
    toolbar.style.transform = "scale(1.05)";
  });

  toolbar.addEventListener("mouseleave", () => {
    toolbar.style.background = "#667eea";
    toolbar.style.transform = "scale(1)";
  });

  toolbar.addEventListener("click", () => {
    const selectedText = window.getSelection().toString();
    if (selectedText.trim()) {
      chrome.runtime.sendMessage(
        {
          action: "saveSnippet",
          data: {
            id: Date.now(),
            title: "New Snippet from Web",
            description: "Captured from: " + window.location.hostname,
            code: selectedText,
            language: "text",
            tags: ["web-capture"],
            category: "Web Snippets",
            sourceUrl: window.location.href,
            createdAt: new Date().toISOString(),
            isFavorite: false,
          },
        },
        (response) => {
          if (response && response.success) {
            showNotification("✅ Snippet saved!");
          }
        }
      );
    } else {
      showNotification("⚠️ Please select some text first");
    }
  });

  document.body.appendChild(toolbar);
}

// Show notification on page
function showNotification(message) {
  const notification = document.createElement("div");
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        padding: 15px 20px;
        border-radius: 6px;
        font-size: 14px;
        z-index: 10001;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        animation: slideIn 0.3s ease;
    `;
  notification.textContent = message;
  document.body.appendChild(notification);

  // Add animation styles
  const style = document.createElement("style");
  style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
  document.head.appendChild(style);

  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.style.animation = "slideIn 0.3s ease reverse";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}
