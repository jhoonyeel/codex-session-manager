'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { loadSessions } = require('./session-list');
(async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'codex-picker-test-'));
  try {
    const folder = path.join(root, 'sessions', '2026', '01');
    await fs.mkdir(folder, { recursive: true });
    const id = '01a2b1db-1234-5678-9abc-123456789abc';
    await fs.writeFile(path.join(root, 'session_index.jsonl'), JSON.stringify({ id, thread_name: 'Example' }) + '\ninvalid\n');
    await fs.writeFile(path.join(folder, 'a.jsonl'), JSON.stringify({ type: 'session_meta', payload: { id, cwd: '/project' } }) + '\nnot a metadata record\n');
    const childId = '01a2b1db-1234-5678-9abc-123456789abd';
    const subagentId = '01a2b1db-1234-5678-9abc-123456789abe';
    await fs.writeFile(path.join(folder, 'child.jsonl'), JSON.stringify({ type: 'session_meta', payload: { id: childId, parent_thread_id: id } }) + '\n');
    await fs.writeFile(path.join(folder, 'subagent.jsonl'), JSON.stringify({ type: 'session_meta', payload: { id: subagentId, source: { subagent: { other: 'guardian' } } } }) + '\n');
    await fs.writeFile(path.join(folder, 'bad.jsonl'), 'bad json\n');
    const result = await loadSessions(root);
    assert.equal(result.sessions.length, 1);
    assert.equal(result.sessions[0].title, 'Example');
    assert.equal(result.sessions[0].cwd, '/project');
    assert.equal(result.sessions[0].id, id);
    assert.equal(result.skipped, 1);
    console.log('Session listing: passed');
  } finally { await fs.rm(root, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exitCode = 1; });
