// The outside libraries are built into index.html, unchanged (TD-2). Run from the project folder:
//   node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readPlanner, readLibraries, libraryBlocks, withoutLibraries, sha384, LIBRARIES_START, LIBRARIES_END } from './helpers.mjs';

const html = readPlanner();
const libraries = readLibraries();
const blocks = libraryBlocks(html);
const blockFor = name => blocks.filter(b => b.name === name);

test('L1. the page loads no outside code', () => {
  const page = withoutLibraries(html);
  assert.doesNotMatch(page, /<script\b[^>]*\bsrc\s*=/i, 'a <script src=...> tag');
  assert.doesNotMatch(page, /<link\b[^>]*\bhref\s*=\s*["']?(https?:)?\/\//i, 'an outside <link href=...>');
  assert.doesNotMatch(page, /@import\b/i, 'a CSS @import');
  assert.doesNotMatch(page, /\bimport\s*\(\s*["'`]/, 'an import("...") call');
});

test('L2. each library is built in once, exactly as published', () => {
  assert.deepEqual(blocks.map(b => b.name).sort(), libraries.map(l => l.name).sort(),
    'the built-in libraries are the ones in vendor/libraries.json');
  for (const lib of libraries) {
    const found = blockFor(lib.name);
    assert.equal(found.length, 1, `${lib.name}: built in ${found.length} times`);
    assert.equal(found[0].version, lib.version, `${lib.name}: version`);
    assert.equal(sha384(Buffer.from(found[0].code, 'utf8')), lib.sha384, `${lib.name}: hash differs from vendor/libraries.json`);
  }
});

// A "</script" inside a library would end its block early, in the browser as here,
// leaving the rest of the library as stray text between the markers.
test('L3. the library blocks are whole, and all between the markers', () => {
  const start = html.indexOf(LIBRARIES_START);
  const end = html.indexOf(LIBRARIES_END);
  assert.ok(start !== -1 && end > start, 'library markers not found in order');
  const between = withoutLibraries(html.slice(start + LIBRARIES_START.length, end));
  assert.equal(between.replace(/<!--[^>]*-->/g, '').trim(), '', 'stray text between the markers');
  // The inliner rewrites only this region, so a block outside it would never be updated.
  for (const b of blocks) assert.ok(b.start > start && b.end < end, `${b.name} is outside the library markers`);
  for (const b of blocks) assert.doesNotMatch(b.code, /<script/i, `${b.name} contains "<script"`);
});

test('L4. the libraries come before the app\'s own script', () => {
  const app = html.indexOf('<script>');
  assert.notEqual(app, -1, 'the app\'s <script> was not found');
  for (const b of blocks) assert.ok(b.end < app, `${b.name} comes after the app's script`);
});

test('L5. the built-in libraries work', () => {
  const sandbox = vm.createContext({});
  for (const lib of libraries) {
    const [b] = blockFor(lib.name);
    assert.ok(b, `${lib.name} missing`);
    vm.runInContext(b.code, sandbox, { filename: `${lib.name} (built in)` });
  }
  const { LZString, luxon, XLSX } = sandbox;

  const sample = JSON.stringify({ schedule: ['RPG26ND123', 'BGM26ND456'], prefs: { crossVenueBuffer: 15 } });
  assert.equal(LZString.decompress(LZString.compress(sample)), sample, 'LZ-String round trip');

  const dt = luxon.DateTime.fromFormat('07/30/2026 02:00 PM', 'MM/dd/yyyy hh:mm a', { zone: 'America/Indiana/Indianapolis' });
  assert.equal(dt.toUTC().toISO(), '2026-07-30T18:00:00.000Z', 'Luxon: Indianapolis time');

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Game ID', 'Title', 'Cost $'], ['RPG26ND123', 'Test game', 4]]), 'Events');
  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  const back = XLSX.read(bytes, { type: 'array' });
  const rows = XLSX.utils.sheet_to_json(back.Sheets[back.SheetNames[0]], { defval: '' });
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), [{ 'Game ID': 'RPG26ND123', Title: 'Test game', 'Cost $': 4 }], 'SheetJS round trip');
});
