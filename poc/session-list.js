'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { sessionId } = require('./session');

async function loadSessions(codexHome = process.env.CODEX_HOME || path.join(os.homedir(), '.codex')) {
  const titles = new Map();
  try {
    const index = await fs.readFile(path.join(codexHome, 'session_index.jsonl'), 'utf8');
    for (const line of index.split('\n')) {
      try {
        const entry = JSON.parse(line);
        const id = typeof entry.id === 'string' && sessionId(entry.id);
        if (id && typeof entry.thread_name === 'string') titles.set(id, entry.thread_name.trim());
      } catch {} // An incomplete or malformed index entry is skipped.
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const sessions = new Map();
  let skipped = 0;
  async function walk(dir) {
    let entries;
    try { entries = await fs.readdir(dir, { withFileTypes: true }); }
    catch (error) {
      if (dir === path.join(codexHome, 'sessions')) throw error;
      skipped++;
      return;
    }
    for (const entry of entries) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) { await walk(file); continue; }
      if (!entry.isFile() || !entry.name.endsWith('.jsonl')) continue;
      let handle;
      try {
        handle = await fs.open(file, 'r');
        // Only parse the first JSONL record, which contains session metadata.
        const buffer = Buffer.alloc(256 * 1024);
        const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
        const text = buffer.toString('utf8', 0, bytesRead);
        const end = text.indexOf('\n');
        if (end < 0 && bytesRead === buffer.length) { skipped++; continue; }
        const record = JSON.parse(end < 0 ? text : text.slice(0, end));
        const meta = record.type === 'session_meta' && record.payload;
        const id = typeof meta?.id === 'string' && sessionId(meta.id);
        if (!id) { skipped++; continue; }
        // Child threads (including Guardian reviews) are not top-level sessions.
        if (meta.parent_thread_id || meta.source?.subagent) continue;
        const stat = await handle.stat();
        const item = { id, title: titles.get(id) || 'Untitled session', cwd: typeof meta.cwd === 'string' ? meta.cwd : '', updated: stat.mtimeMs };
        if (!sessions.has(id) || sessions.get(id).updated < item.updated) sessions.set(id, item);
      } catch { skipped++; }
      finally { if (handle) await handle.close(); }
    }
  }
  await walk(path.join(codexHome, 'sessions'));
  return { sessions: [...sessions.values()].sort((a, b) => b.updated - a.updated), skipped };
}
module.exports = { loadSessions };
