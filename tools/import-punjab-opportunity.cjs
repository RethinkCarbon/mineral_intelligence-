#!/usr/bin/env node
/**
 * Reviewed import / merge for Punjab opportunities.
 * Usage:
 *   node tools/import-punjab-opportunity.cjs path/to/record.json
 *
 * Rules:
 * - Stable `id` required.
 * - Will not overwrite a record whose `reviewState` is `checked` with an incoming
 *   record that has an older `statusCheckedAt` / source publicationDate.
 * - Writes a merge report; does not invent geometry or open status.
 * - This is a reviewed update path — not a live government API adapter.
 */

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const storePath = path.join(root, 'data', 'punjab-opportunity-import-log.json');

function loadLog() {
  if (!fs.existsSync(storePath)) return { updates: [] };
  return JSON.parse(fs.readFileSync(storePath, 'utf8'));
}

function saveLog(log) {
  fs.mkdirSync(path.dirname(storePath), { recursive: true });
  fs.writeFileSync(storePath, JSON.stringify(log, null, 2));
}

function parseDate(s) {
  if (!s) return 0;
  const t = Date.parse(s);
  return Number.isNaN(t) ? 0 : t;
}

const file = process.argv[2];
if (!file) {
  console.log('Usage: node tools/import-punjab-opportunity.cjs <record.json>');
  console.log('Place curated records into punjab-opportunities.js after review.');
  console.log('This helper only validates merge safety and appends an audit log.');
  process.exit(0);
}

const incoming = JSON.parse(fs.readFileSync(file, 'utf8'));
const records = Array.isArray(incoming) ? incoming : [incoming];
const log = loadLog();

for (const rec of records) {
  if (!rec.id) throw new Error('Each record needs a stable id');
  if (!rec.documents?.length) throw new Error(rec.id + ': documents/source required');
  if (rec.geometry?.type === 'polygon' && !rec.geometry.coordinates) {
    throw new Error(rec.id + ': polygon geometry requires coordinates');
  }
  const prior = log.updates.filter((u) => u.id === rec.id).sort((a, b) => parseDate(b.statusCheckedAt) - parseDate(a.statusCheckedAt))[0];
  if (prior && parseDate(prior.statusCheckedAt) > parseDate(rec.statusCheckedAt)) {
    console.error('REFUSED: would overwrite newer reviewed correction with older notice for', rec.id);
    console.error('  prior checked', prior.statusCheckedAt, 'incoming', rec.statusCheckedAt);
    process.exitCode = 2;
    continue;
  }
  log.updates.push({
    id: rec.id,
    statusCheckedAt: rec.statusCheckedAt,
    reviewState: rec.reviewState,
    sourceUrls: (rec.documents || []).map((d) => d.url),
    importedAt: new Date().toISOString(),
    note: 'Validated for merge. Apply manually to punjab-opportunities.js after human review.'
  });
  console.log('OK to merge after review:', rec.id);
}

saveLog(log);
console.log('Audit log:', storePath);
