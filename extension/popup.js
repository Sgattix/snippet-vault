// popup.js - Popup script for SnippetVault extension

const VERCEL_URL =
  "https://snippet-vault-deploy-poy5d7jrn-sgattixs-projects.vercel.app";

document.addEventListener("DOMContentLoaded", () => {
  const addSnippetBtn = document.getElementById("addSnippet");
  const viewSnippetsBtn = document.getElementById("viewSnippets");

  if (!addSnippetBtn || !viewSnippetsBtn) {
    console.error("Buttons not found in DOM");
    return;
  }

  // Add Snippet button - captures selected text from page
  addSnippetBtn.addEventListener("click", async () => {
    try {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tabs || tabs.length === 0) {
        alert("❌ Error: No active tab found");
        return;
      }

      const tabId = tabs[0].id;
      let selectedText = "";

      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tabId },
          function: () => window.getSelection().toString(),
        });

        selectedText = (results && results[0] && results[0].result) || "";
      } catch (scriptError) {
        console.error("Script execution error:", scriptError);
        // Proceed with empty text if script fails
      }

      const snippetData = {
        id: Date.now(),
        title: "New Snippet",
        description: "",
        code: selectedText,
        language: "javascript",
        tags: [],
        category: "General",
        createdAt: new Date().toISOString(),
        isFavorite: false,
      };

      // Save snippet with Vercel sync
      await saveSnippetAndSync(snippetData);
    } catch (error) {
      console.error("Error in addSnippet:", error);
      alert("❌ Error: " + error.message);
    }
  });

  // View Snippets button - opens full application
  viewSnippetsBtn.addEventListener("click", () => {
    chrome.tabs.create({
      url: VERCEL_URL,
    });
  });

  // Load and display recent snippets count
  loadSnippetsCount();
});

// Save snippet to extension storage AND sync to Vercel site
async function saveSnippetAndSync(snippetData) {
  console.log("Saving snippet and syncing:", snippetData);

  // First, save to extension storage
  await chrome.runtime.sendMessage({
    action: "saveSnippet",
    data: snippetData,
  });

  // Then, try to sync to Vercel site localStorage
  const allTabs = await chrome.tabs.query({});
  const vercelTab = allTabs.find(
    (tab) =>
      tab.url.includes("snippet-vault-deploy") ||
      tab.url.includes("localhost:3000")
  );

  if (vercelTab) {
    // Vercel site is already open, sync immediately
    console.log("Vercel site is open, syncing snippet");
    try {
      await chrome.tabs.sendMessage(vercelTab.id, {
        action: "saveSnippetToLocalStorage",
        data: snippetData,
      });
      alert("✅ Snippet saved successfully!");
    } catch (error) {
      console.error("Error sending message to Vercel tab:", error);
      alert("✅ Snippet saved in extension (Vercel site not responding)");
    }
    window.close();
  } else {
    // Vercel site is not open, open it and wait for sync
    console.log("Vercel site not open, opening it");
    const newTab = await chrome.tabs.create({
      url: VERCEL_URL,
      active: false,
    });

    // Wait for the tab to load and content script to inject
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // Send message to the new tab to sync
    try {
      await chrome.tabs.sendMessage(newTab.id, {
        action: "saveSnippetToLocalStorage",
        data: snippetData,
      });
      alert("✅ Snippet saved successfully! Opening your snippet manager...");
      // Activate the tab to show the user
      chrome.tabs.update(newTab.id, { active: true });
    } catch (error) {
      console.error("Error syncing to new Vercel tab:", error);
      alert("✅ Snippet saved. Apri il sito per sincronizzare.");
    }

    window.close();
  }
}

// Load and display number of saved snippets
function loadSnippetsCount() {
  chrome.runtime.sendMessage({ action: "getSnippets" }, (response) => {
    const count = response && response.snippets ? response.snippets.length : 0;
    const countEl = document.createElement("p");
    countEl.style.marginTop = "20px";
    countEl.style.fontSize = "12px";
    countEl.style.color = "#fff";
    countEl.textContent = `${count} snippet${count !== 1 ? "s" : ""} saved`;
    document.body.appendChild(countEl);
  });
}
