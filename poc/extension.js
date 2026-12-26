'use strict';

const vscode = require('vscode');
const { sessionId } = require('./session');
const { loadSessions } = require('./session-list');

const VIEW_TYPE = 'chatgpt.conversationEditor';

function activate(context) {
  const output = vscode.window.createOutputChannel('Codex Session PoC');
  context.subscriptions.push(output);

  async function openSession(useDefault) {
    const raw = await vscode.window.showInputBox({
      title: 'Reopen an existing local Codex session',
      prompt: 'Paste a session UUID, /local/UUID, or openai-codex://route/local/UUID.',
      ignoreFocusOut: true,
      validateInput: value => sessionId(value) ? undefined : 'Enter a full session UUID.'
    });
    if (raw === undefined) return;

    const id = sessionId(raw);
    if (!id) return;
    await openId(id, useDefault);
  }

  async function openId(id, useDefault = false) {
    const uri = vscode.Uri.from({ scheme: 'openai-codex', authority: 'route', path: '/local/' + id });
    const options = { viewColumn: vscode.ViewColumn.Active, preview: false };
    const command = useDefault ? 'vscode.open' : 'vscode.openWith';

    try {
      output.appendLine('Request: ' + command + ' ' + uri.toString());
      if (useDefault) {
        await vscode.commands.executeCommand(command, uri, options);
      } else {
        await vscode.commands.executeCommand(command, uri, VIEW_TYPE, options);
      }

      const matched = vscode.window.tabGroups.all.flatMap(group => group.tabs)
        .find(tab => tab.input instanceof vscode.TabInputCustom &&
          tab.input.uri.toString() === uri.toString() &&
          tab.input.viewType === VIEW_TYPE);

      if (matched) {
        output.appendLine('Matching Codex custom editor tab detected.');
      } else {
        output.appendLine('Open command returned; matching custom editor tab not detected yet.');
        vscode.window.showWarningMessage('Open requested. Verify the editor manually; session reopening is not confirmed.');
      }
    } catch (error) {
      output.appendLine('Open failed: ' + String(error));
      output.show(true);
      vscode.window.showErrorMessage('Codex session open failed. See Codex Session PoC output.');
    }
  }

  async function chooseSession() {
    try {
      const result = await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'Loading local Codex sessions'
      }, () => loadSessions());
      if (!result.sessions.length) {
        vscode.window.showWarningMessage(`No local sessions found. Skipped: ${result.skipped}.`);
        return;
      }
      const items = result.sessions.map(session => ({
        label: session.title.replace(/[\r\n]+/g, ' ') || 'Untitled session',
        description: new Date(session.updated).toLocaleString(),
        detail: [session.cwd, session.id].filter(Boolean).join(' · '),
        id: session.id
      }));
      const selected = await vscode.window.showQuickPick(items, {
        title: 'Open an existing Codex session',
        placeHolder: result.skipped ? `Choose a session (${result.skipped} files skipped)` : 'Choose a session',
        matchOnDescription: true,
        matchOnDetail: true
      });
      if (selected) await openId(selected.id);
    } catch (error) {
      output.appendLine('Failed to list sessions: ' + String(error));
      output.show(true);
      vscode.window.showErrorMessage('Could not list local Codex sessions. See Codex Session PoC output.');
    }
  }

  async function inspect() {
    const extension = vscode.extensions.getExtension('openai.chatgpt');
    output.appendLine('--- Integration diagnostics ---');
    output.appendLine('VS Code: ' + vscode.version);
    output.appendLine('Remote: ' + (vscode.env.remoteName || 'local'));
    output.appendLine('Codex extension visible: ' + Boolean(extension));
    if (extension) {
      output.appendLine('Codex version: ' + extension.packageJSON.version);
      const editors = extension.packageJSON.contributes?.customEditors || [];
      output.appendLine('Declared custom editors: ' + JSON.stringify(editors.map(editor => ({
        viewType: editor.viewType,
        displayName: editor.displayName
      }))));
    }
    const commands = await vscode.commands.getCommands(false);
    output.appendLine('Codex-related command IDs:');
    commands.filter(command => /codex|chatgpt|openai/i.test(command)).sort()
      .forEach(command => output.appendLine('  ' + command));

    output.appendLine('Visible Codex custom editor tabs:');
    for (const group of vscode.window.tabGroups.all) {
      for (const tab of group.tabs) {
        if (tab.input instanceof vscode.TabInputCustom && tab.input.uri.scheme === 'openai-codex') {
          output.appendLine('  ' + tab.input.viewType + ' ' + tab.input.uri.toString());
        }
      }
    }
    output.show(true);
  }

  context.subscriptions.push(
    vscode.commands.registerCommand('codexSessionPoc.choose', chooseSession),
    vscode.commands.registerCommand('codexSessionPoc.open', () => openSession(false)),
    vscode.commands.registerCommand('codexSessionPoc.openDefault', () => openSession(true)),
    vscode.commands.registerCommand('codexSessionPoc.inspect', inspect)
  );
}

module.exports = { activate };
