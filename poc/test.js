'use strict';
const assert = require('node:assert/strict');
const { sessionId } = require('./session');
const id = '01a2b1db-1234-5678-9abc-123456789abc';
for (const x of [id, '/local/' + id, 'openai-codex:/local/' + id, 'openai-codex://route/local/' + id, ' ' + id + ' ']) {
  assert.equal(sessionId(x), id);
}
for (const x of ['', '../bad', '/local/abc', 'https://evil/' + id, 'openai-codex://evil/local/' + id, id + '?x=1']) {
  assert.equal(sessionId(x), null);
}
console.log('Session ID validation: passed');
