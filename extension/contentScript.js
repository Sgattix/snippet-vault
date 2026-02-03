// contentScript.js - Content script for SnippetVault extension

console.log("SnippetVault content script loaded");

// Create floating toolbar for snippet capture
let toolbar = null;
let isAuthenticated = false;
let cachedSelection = "";

// Check auth status
chrome.runtime.sendMessage({ action: "getAuth" }, (auth) => {
  isAuthenticated = !!(auth && auth.accessToken);
  if (isAuthenticated) {
    initToolbar();
  }
});

// Listen for auth changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "local" && changes.snippetvault_auth) {
    const auth = changes.snippetvault_auth.newValue;
    isAuthenticated = !!(auth && auth.accessToken);

    if (isAuthenticated && !toolbar) {
      initToolbar();
    } else if (!isAuthenticated && toolbar) {
      removeToolbar();
    }
  }
});

// Cache selection before toolbar click clears it
document.addEventListener("selectionchange", () => {
  const selection = window.getSelection();
  const text = selection ? selection.toString() : "";
  cachedSelection = text.trim();
});

function initToolbar() {
  // Don't create toolbar on extension pages
  if (window.location.protocol === "chrome-extension:") {
    return;
  }

  // Remove existing toolbar if any
  if (toolbar) {
    removeToolbar();
  }

  createSnippetToolbar();
}

function removeToolbar() {
  if (toolbar) {
    toolbar.remove();
    toolbar = null;
  }
}

// Create floating toolbar for snippet capture
function createSnippetToolbar() {
  toolbar = document.createElement("div");
  toolbar.id = "snippetvault-toolbar";
  toolbar.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 12px 18px;
    border-radius: 50px;
    border: none;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    z-index: 999999;
    box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
    transition: all 0.3s ease;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: flex;
    align-items: center;
    gap: 8px;
    opacity: 0;
    animation: slideInUp 0.5s ease forwards;
  `;

  toolbar.innerHTML = `
    <span style="font-size: 18px;">📋</span>
    <span>Save to Vault</span>
  `;

  toolbar.title = "Save selected text to SnippetVault";

  toolbar.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  // Add hover effect
  toolbar.addEventListener("mouseenter", () => {
    toolbar.style.transform = "translateY(-4px) scale(1.05)";
    toolbar.style.boxShadow = "0 6px 25px rgba(102, 126, 234, 0.5)";
  });

  toolbar.addEventListener("mouseleave", () => {
    toolbar.style.transform = "translateY(0) scale(1)";
    toolbar.style.boxShadow = "0 4px 20px rgba(102, 126, 234, 0.4)";
  });

  toolbar.addEventListener("click", handleToolbarClick);

  // Add animation styles
  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideInUp {
      from {
        opacity: 0;
        transform: translateY(100px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes fadeOut {
      from {
        opacity: 1;
      }
      to {
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(toolbar);
}

async function handleToolbarClick() {
  const selectedText = cachedSelection || window.getSelection().toString();

  if (!selectedText.trim()) {
    showNotification("⚠️ Please select some text first", "warning");
    return;
  }

  // Check auth status again
  chrome.runtime.sendMessage({ action: "getAuth" }, async (auth) => {
    if (!auth || !auth.accessToken) {
      showNotification("🔒 Please log in to save snippets", "error");
      return;
    }

    toolbar.style.opacity = "0.6";
    toolbar.style.pointerEvents = "none";

    try {
      const response = await chrome.runtime.sendMessage({
        action: "saveSnippet",
        data: {
          title: "Quick Capture",
          description: `Captured from: ${(document.title || window.location.hostname).slice(0, 97) + "..."}`,
          code: selectedText,
          language: detectLanguage(selectedText),
          tags: ["web-capture"],
          folder: "Uncategorized",
          isFavorite: false,
        },
      });

      if (response && response.success) {
        showNotification("✅ Snippet saved successfully!", "success");

        // Clear selection
        window.getSelection().removeAllRanges();
      } else {
        showNotification(
          `❌ ${response.error || "Failed to save snippet"}`,
          "error",
        );
      }
    } catch (error) {
      console.error("Error saving snippet:", error);
      showNotification("❌ Failed to save snippet", "error");
    } finally {
      toolbar.style.opacity = "1";
      toolbar.style.pointerEvents = "auto";
    }
  });
}

// Show notification on page
function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === "success" ? "#4caf50" : type === "error" ? "#f44336" : "#667eea"};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    z-index: 1000000;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    animation: slideInRight 0.3s ease;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  `;
  notification.textContent = message;

  // Add animation styles
  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideInRight {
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

  document.body.appendChild(notification);

  // Remove notification after 3 seconds
  setTimeout(() => {
    notification.style.animation = "slideInRight 0.3s ease reverse";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function detectLanguage(code) {
  // Simple language detection based on keywords
  if (
    code.includes("function") ||
    code.includes("const") ||
    code.includes("let") ||
    code.includes("=>")
  ) {
    return "javascript";
  } else if (
    code.includes("def ") ||
    code.includes("import ") ||
    code.includes("print(")
  ) {
    return "python";
  } else if (code.includes("<?php") || code.includes("<?=")) {
    return "php";
  } else if (
    (code.includes("<") && code.includes(">")) ||
    code.includes("<!DOCTYPE")
  ) {
    return "html";
  } else if (
    code.includes("{") &&
    (code.includes("px") || code.includes("color:"))
  ) {
    return "css";
  } else if (
    code.includes("SELECT") ||
    code.includes("FROM") ||
    code.includes("WHERE")
  ) {
    return "sql";
  } else if (code.includes("package ") || code.includes("func ")) {
    return "go";
  } else if (code.includes("class ") && code.includes("public")) {
    return "java";
  }
  return "text";
}
