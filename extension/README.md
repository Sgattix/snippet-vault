# SnippetVault Chrome Extension

A powerful browser extension for managing and organizing code snippets on the fly. Save, edit, search, and manage your code snippets directly from your browser.

## Features

✨ **Quick Snippet Capture**

- Save selected text from any webpage instantly
- Add snippets via context menu (right-click)
- Floating toolbar for easy access

📌 **Snippet Management**

- Create, edit, and delete snippets
- Support for multiple programming languages
- Add descriptions, tags, and categories
- Copy snippets to clipboard with one click

🔍 **Search & Filter**

- Instant search across all snippets
- Filter by title, description, code content, and tags

💾 **Persistent Storage**

- All snippets are saved in Chrome's local storage
- Data persists across browser sessions

🎨 **Beautiful UI**

- Modern, clean interface
- Responsive design for different screen sizes
- Smooth animations and interactions

## Installation

### For Development

1. Clone or download this project
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top right corner)
4. Click "Load unpacked"
5. Select the `extension` folder from this project

### For Production (Chrome Web Store)

Upload the extension folder to the Chrome Web Store Developer Dashboard.

## How to Use

### Save a Snippet from a Website

**Method 1: Using the Toolbar**

1. Highlight any text on a webpage
2. Click the "📌 Save Selection" button that appears in the bottom-right corner
3. The snippet is automatically saved!

**Method 2: Using Context Menu**

1. Highlight any text on a webpage
2. Right-click and select "Save as Snippet"
3. Done! The snippet is saved

**Method 3: Using the Popup**

1. Click the SnippetVault icon in your toolbar
2. Click "📌 Add Snippet" button
3. The selected text (if any) will be captured
4. Edit the details and save

### View and Manage Snippets

1. Click the SnippetVault extension icon
2. Click "📂 View All Snippets"
3. Browse your snippet collection

### Create a New Snippet

1. Open the Snippets Manager (see above)
2. Click "+ New Snippet"
3. Fill in:
   - **Title** (required)
   - **Description** (optional)
   - **Language** (required) - choose from JavaScript, Python, Java, etc.
   - **Code** (required) - paste your code
   - **Tags** (optional) - separate with commas
   - **Category** (optional) - organize your snippets
4. Click "Save Snippet"

### Search Snippets

1. Open the Snippets Manager
2. Use the search box at the top
3. Search by title, description, code content, or tags
4. Results update in real-time

### Edit a Snippet

1. Open the Snippets Manager
2. Find the snippet you want to edit
3. Click the "✏️ Edit" button
4. Modify the details
5. Click "Save Snippet"

### Delete a Snippet

1. Open the Snippets Manager
2. Find the snippet
3. Click the "🗑️ Delete" button
4. Confirm the deletion

### Copy a Snippet

1. Open the Snippets Manager
2. Find the snippet you need
3. Click the "📋 Copy" button
4. The code is copied to your clipboard
5. Paste it anywhere with Ctrl+V (or Cmd+V on Mac)

## File Structure

```
extension/
├── manifest.json          # Extension configuration
├── background.js          # Service worker (message handling, storage)
├── contentScript.js       # Injected into web pages (toolbar, text capture)
├── popup.html            # Extension popup UI
├── popup.js              # Popup event handlers
├── popup.css             # Popup styling
├── snippets.html         # Snippet manager page
├── snippets.js           # Snippet manager logic
├── snippets.css          # Snippet manager styling
├── images/               # Extension icons
└── README.md             # This file
```

## Supported Languages

- JavaScript
- Python
- TypeScript
- HTML
- CSS
- SQL
- Java
- C++
- C#
- Go
- Rust
- Plain Text

## Storage

Snippets are stored in `chrome.storage.local`, which means:

- Data is local to your browser (not synced to the cloud)
- Data persists across browser sessions
- Each Chrome profile has its own snippet database
- Data is cleared if you clear your browser's storage

To view your stored snippets:

1. Open Chrome DevTools (F12)
2. Go to "Application" tab
3. Click "Local Storage" → Select the extension URL
4. Look for the `snippets` key

## Permissions

The extension requests the following permissions:

- **storage** - To save snippets locally
- **activeTab** - To access the active tab information
- **scripting** - To inject content scripts
- **contextMenus** - To add right-click menu options
- **tabs** - To manage browser tabs

## Tips & Tricks

💡 **Pro Tips**

- Use descriptive titles for easy searching
- Add relevant tags to categorize snippets
- Copy the full code with one click
- Search works on all snippet fields
- Right-click context menu is the fastest way to save

## Troubleshooting

**❌ Snippets not saving?**

- Make sure the extension is enabled in `chrome://extensions/`
- Check that you have granted storage permissions
- Try saving a test snippet

**❌ Can't find a snippet?**

- Use the search feature - it searches title, description, code, and tags
- Check if you used a different capitalization

**❌ Extension icon not showing?**

- Make sure the extension is enabled
- Reload the extension in `chrome://extensions/`
- Try pinning the extension to your toolbar

**❌ Lost my snippets after browser update?**

- Snippets should persist - check your browser settings
- Make sure you didn't clear browsing data with "Cookies and other site data" checked

## Development Notes

The extension uses:

- **Manifest V3** - Latest Chrome extension standard
- **Chrome Storage API** - For persistent data storage
- **Content Scripts** - For web page interaction
- **Service Workers** - For background tasks
- **Vanilla JavaScript** - No frameworks for minimal overhead
- **CSS3** - Modern styling with flexbox and grid

## Future Enhancements

Potential features for future versions:

- Export/Import snippets as JSON
- Cloud sync across devices
- Syntax highlighting in the editor
- Code sharing with others
- Keyboard shortcuts for quick access
- Dark mode toggle
- Snippet categories and favorites
- Code snippets versioning/history

## License

MIT License - Feel free to use and modify this extension

## Support

For issues, feature requests, or feedback, please open an issue in the repository.

---

**Enjoy managing your code snippets! 🚀**
