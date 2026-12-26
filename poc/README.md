# Codex Session Reopen PoC

Opens a local Codex conversation using the installed Codex extension's internal editor and URI. The session picker reads local session metadata and the local title index; it does not modify them. This is an unsupported integration and may break when Codex changes.

## Run

Open the project root in a WSL-connected VS Code window with Codex installed and working. Select **Run Codex Session PoC** in Run and Debug and press F5. In the Extension Development Host window:

1. Run **Codex Session PoC: Choose Existing Session** to select a local session by title, path, or UUID. The list is ordered by session file modification time. Sessions without an indexed title appear as Untitled session.
2. For a manual test, open a disposable Codex conversation, note its session UUID, and close the editor tab.
3. Run **Codex Session PoC: Open Existing Session** and enter the UUID, `/local/UUID`, or `openai-codex://route/local/UUID`.
4. Verify the original messages appear. Optionally send a follow-up in the disposable conversation; that changes its history.
5. If necessary, run **Codex Session PoC: Inspect Integration** for local diagnostics. Redact session identifiers before sharing output. The fallback command uses the default editor.

The command constructs `openai-codex://route/local/<UUID>` and opens it with `vscode.openWith` and `chatgpt.conversationEditor`. A matching tab does not prove that conversation content loaded. `preview: false` is not editor pinning. Restart restoration and other management features are not implemented or tested.

Run parser tests with `node poc/test.js` from the project root.
