// Get configuration
const API_URL =
  (typeof CONFIG !== "undefined" && CONFIG?.API_URL) || "http://localhost:3333";
const APP_URL =
  (typeof CONFIG !== "undefined" && CONFIG?.APP_URL) || "http://localhost:3000";

// State management
let currentUser = null;
let folders = [];

// DOM Elements
const authView = document.getElementById("authView");
const mainView = document.getElementById("mainView");
const loadingView = document.getElementById("loadingView");
const emailInput = document.getElementById("email");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const addSnippetBtn = document.getElementById("addSnippet");
const viewSnippetsBtn = document.getElementById("viewSnippets");
const folderSelector = document.getElementById("folderSelector");
const openAppLink = document.getElementById("openApp");
const errorEl = document.getElementById("error");
const statsEl = document.getElementById("stats");

// Initialize popup
document.addEventListener("DOMContentLoaded", async () => {
  await checkAuthStatus();
  setupEventListeners();
});

function setupEventListeners() {
  loginBtn?.addEventListener("click", handleLogin);
  logoutBtn?.addEventListener("click", handleLogout);
  addSnippetBtn?.addEventListener("click", handleAddSnippet);
  viewSnippetsBtn?.addEventListener("click", () => {
    chrome.tabs.create({ url: APP_URL });
  });
  openAppLink?.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: `${APP_URL}/auth/signup` });
  });

  // Allow Enter key for login
  emailInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleLogin();
  });
  usernameInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleLogin();
  });
  passwordInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleLogin();
  });
}

async function checkAuthStatus() {
  showView("loading");
  try {
    const auth = await getStoredAuth();
    if (auth && auth.accessToken) {
      // Verify token is still valid
      const isValid = await verifyToken(auth.accessToken);
      if (isValid) {
        currentUser = auth;
        await loadFolders();
        await loadStats();
        showView("main");
      } else {
        // Try to refresh token
        const refreshed = await refreshAccessToken(auth.refreshToken);
        if (refreshed) {
          currentUser = refreshed;
          await loadFolders();
          await loadStats();
          showView("main");
        } else {
          await clearAuth();
          showView("auth");
        }
      }
    } else {
      showView("auth");
    }
  } catch (error) {
    console.error("Auth check error:", error);
    showView("auth");
  }
}

async function handleLogin() {
  const email = emailInput.value.trim();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !username || !password) {
    showError("Please enter email, username, and password");
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "Logging in...";
  hideError();

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    const data = await response.json();

    // Store auth data
    await chrome.storage.local.set({
      snippetvault_auth: {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        user: data.user,
      },
    });

    currentUser = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      user: data.user,
    };

    await loadFolders();
    await loadStats();
    showView("main");
  } catch (error) {
    console.error("Login error:", error);
    showError(error.message || "Login failed. Please try again.");
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Login";
  }
}

async function handleLogout() {
  try {
    // Call logout API
    await apiRequest("/auth/logout", { method: "POST" });
  } catch (error) {
    console.error("Logout API error:", error);
  }

  await clearAuth();
  showView("auth");
}

async function handleAddSnippet() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs || tabs.length === 0) {
      showError("No active tab found");
      return;
    }

    const tabId = tabs[0].id;
    let selectedText = "";

    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId },
        function: () => window.getSelection().toString(),
      });
      selectedText = (results && results[0] && results[0].result) || "";
    } catch (scriptError) {
      console.error("Script execution error:", scriptError);
    }

    if (!selectedText.trim()) {
      showError("Please select some text first");
      return;
    }

    const selectedFolder = folderSelector.value || "Uncategorized";

    addSnippetBtn.disabled = true;
    addSnippetBtn.textContent = "Saving...";

    const snippetData = {
      title: "Quick Capture",
      description: `Captured from: ${tabs[0].title || tabs[0].url}`,
      code: selectedText,
      language: detectLanguage(selectedText),
      tags: ["quick-capture"],
      folder: selectedFolder,
      isFavorite: false,
    };

    const response = await apiRequest("/snippets", {
      method: "POST",
      body: JSON.stringify(snippetData),
    });

    if (response) {
      showSuccess("Snippet saved successfully!");
      await loadStats();
      setTimeout(() => window.close(), 1500);
    }
  } catch (error) {
    console.error("Error saving snippet:", error);
    showError(error.message || "Failed to save snippet");
  } finally {
    addSnippetBtn.disabled = false;
    addSnippetBtn.textContent = "📋 Save Selection";
  }
}

async function loadFolders() {
  try {
    const response = await apiRequest("/snippets/folders/list");
    folders = response.folders || [];

    // Populate folder selector
    folderSelector.innerHTML = "";
    folders.forEach((folder) => {
      const option = document.createElement("option");
      option.value = folder;
      option.textContent = folder;
      folderSelector.appendChild(option);
    });

    // Add Uncategorized if not present
    if (!folders.includes("Uncategorized")) {
      const option = document.createElement("option");
      option.value = "Uncategorized";
      option.textContent = "Uncategorized";
      folderSelector.appendChild(option);
    }
  } catch (error) {
    console.error("Error loading folders:", error);
    // Add default folder
    folderSelector.innerHTML =
      '<option value="Uncategorized">Uncategorized</option>';
  }
}

async function loadStats() {
  try {
    const response = await apiRequest("/users/stats");
    if (response && statsEl) {
      statsEl.innerHTML = `
        <div><strong>${response.totalSnippets || 0}</strong> Snippets</div>
        <div><strong>${response.totalFolders || 0}</strong> Folders</div>
      `;
    }
  } catch (error) {
    console.error("Error loading stats:", error);
  }
}

async function apiRequest(endpoint, options = {}) {
  const auth = await getStoredAuth();
  if (!auth || !auth.accessToken) {
    throw new Error("Not authenticated");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.accessToken}`,
      ...options.headers,
    },
  });

  if (response.status === 401) {
    // Try to refresh token
    const refreshed = await refreshAccessToken(auth.refreshToken);
    if (refreshed) {
      // Retry request with new token
      return apiRequest(endpoint, options);
    } else {
      await clearAuth();
      showView("auth");
      throw new Error("Session expired. Please log in again.");
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Request failed: ${response.status}`);
  }

  return response.json();
}

async function verifyToken(token) {
  try {
    const response = await fetch(`${API_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.ok;
  } catch {
    return false;
  }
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
    const auth = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      user: currentUser?.user,
    };

    await chrome.storage.local.set({ snippetvault_auth: auth });
    return auth;
  } catch (error) {
    console.error("Token refresh error:", error);
    return null;
  }
}

async function getStoredAuth() {
  const result = await chrome.storage.local.get(["snippetvault_auth"]);
  return result.snippetvault_auth || null;
}

async function clearAuth() {
  await chrome.storage.local.remove(["snippetvault_auth"]);
  currentUser = null;
}

function showView(view) {
  authView.style.display = view === "auth" ? "flex" : "none";
  mainView.style.display = view === "main" ? "flex" : "none";
  loadingView.style.display = view === "loading" ? "flex" : "none";
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.add("show");
}

function hideError() {
  errorEl.classList.remove("show");
}

function showSuccess(message) {
  if (statsEl) {
    statsEl.innerHTML = `<div style="color: #4caf50;">✅ ${message}</div>`;
  }
}

function detectLanguage(code) {
  if (
    code.includes("function") ||
    code.includes("const") ||
    code.includes("let")
  ) {
    return "javascript";
  } else if (code.includes("def ") || code.includes("import ")) {
    return "python";
  } else if (code.includes("<") && code.includes(">")) {
    return "html";
  } else if (code.includes("{") && code.includes("}")) {
    return "css";
  }
  return "text";
}
