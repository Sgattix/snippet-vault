"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerConfigCommands = exports.registerEditorCommands = exports.registerSnippetCommands = exports.registerAuthCommands = void 0;
var auth_commands_1 = require("./auth.commands");
Object.defineProperty(exports, "registerAuthCommands", { enumerable: true, get: function () { return auth_commands_1.registerAuthCommands; } });
var snippet_commands_1 = require("./snippet.commands");
Object.defineProperty(exports, "registerSnippetCommands", { enumerable: true, get: function () { return snippet_commands_1.registerSnippetCommands; } });
var editor_commands_1 = require("./editor.commands");
Object.defineProperty(exports, "registerEditorCommands", { enumerable: true, get: function () { return editor_commands_1.registerEditorCommands; } });
var config_commands_1 = require("./config.commands");
Object.defineProperty(exports, "registerConfigCommands", { enumerable: true, get: function () { return config_commands_1.registerConfigCommands; } });
//# sourceMappingURL=index.js.map