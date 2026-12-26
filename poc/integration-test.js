'use strict';
const assert = require('node:assert/strict');
const Module = require('node:module');
const id = '01a2b1db-1234-5678-9abc-123456789abc';
const registrations = new Map();
const calls = [];
let entered = `openai-codex://route/local/${id}`;
const vscode = {
  Uri: { from: x => ({ ...x, toString: () => `${x.scheme}://${x.authority}${x.path}` }) },
  ViewColumn: { Active: -1 },
  TabInputCustom: class {},
  window: {
    createOutputChannel: () => ({ appendLine() {}, show() {}, dispose() {} }),
    showInputBox: async options => { assert.equal(options.validateInput(entered), undefined); return entered; },
    showInformationMessage() {}, showWarningMessage() {}, showErrorMessage(message) { throw new Error(message); },
    tabGroups: { all: [] }
  },
  commands: {
    registerCommand: (name, fn) => { registrations.set(name, fn); return { dispose() {} }; },
    executeCommand: async (...args) => calls.push(args)
  }
};
const originalLoad = Module._load;
Module._load = function(request, ...args) { return request === 'vscode' ? vscode : originalLoad.call(this, request, ...args); };
const extension = require('./extension');
Module._load = originalLoad;
extension.activate({ subscriptions: [] });
(async () => {
  await registrations.get('codexSessionPoc.open')();
  assert.equal(calls[0][0], 'vscode.openWith');
  assert.equal(calls[0][1].toString(), `openai-codex://route/local/${id}`);
  assert.equal(calls[0][2], 'chatgpt.conversationEditor');
  assert.equal(calls[0][3].preview, false);
  entered = id;
  await registrations.get('codexSessionPoc.openDefault')();
  assert.equal(calls[1][0], 'vscode.open');
  assert.equal(calls[1][1].toString(), `openai-codex://route/local/${id}`);
  console.log('Open command integration with mocked VS Code: passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
