'use strict';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sessionId(input) {
  const value = input.trim();
  const id = value.replace(/^(?:openai-codex:(?:\/\/route)?)?\/local\//i, '');
  return UUID.test(id) ? id.toLowerCase() : null;
}

module.exports = { sessionId };
