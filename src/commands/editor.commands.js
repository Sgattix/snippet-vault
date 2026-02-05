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
exports.registerEditorCommands = registerEditorCommands;
const vscode = __importStar(require("vscode"));
function registerEditorCommands(context, snippetService) {
    // Insert snippet at cursor
    context.subscriptions.push(vscode.commands.registerCommand("snippetvault.insertSnippet", async (snippetArg) => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage("No active editor found");
            return;
        }
        try {
            let snippet = null;
            if (snippetArg && typeof snippetArg === "object" && snippetArg.code) {
                snippet = snippetArg;
            }
            else if (typeof snippetArg === "string") {
                snippet = await snippetService.getSnippet(snippetArg);
            }
            else if (snippetArg?.id) {
                snippet = await snippetService.getSnippet(snippetArg.id);
            }
            if (!snippet) {
                vscode.window.showErrorMessage("Snippet not found");
                return;
            }
            const position = editor.selection.active;
            await editor.edit((editBuilder) => {
                editBuilder.insert(position, snippet.code);
            });
            vscode.window.showInformationMessage("Snippet inserted!");
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to insert snippet: ${error.response?.data?.message || error.message}`);
        }
    }));
}
//# sourceMappingURL=editor.commands.js.map