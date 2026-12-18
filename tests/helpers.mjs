// Shared by the tests and scripts/inline-libraries.mjs.
// PLANNER_HTML=<file> and PLANNER_LIBRARIES=<file> point them at other copies,
// such as ones broken on purpose.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const fromRoot = path => fileURLToPath(new URL(`../${path}`, import.meta.url));

export const plannerPath = () => process.env.PLANNER_HTML || fromRoot('index.html');
export const librariesPath = () => process.env.PLANNER_LIBRARIES || fromRoot('vendor/libraries.json');

export const readPlanner = () => readFileSync(plannerPath(), 'utf8');
export const readLibraries = () => JSON.parse(readFileSync(librariesPath(), 'utf8')).libraries;

export const sha384 = bytes => createHash('sha384').update(bytes).digest('base64');

export const LIBRARIES_START = '<!-- libraries:start -->';
export const LIBRARIES_END = '<!-- libraries:end -->';

// Each built-in library is one <script data-library="NAME" data-version="X">...</script>.
const BLOCK = /<script data-library="([^"]+)" data-version="([^"]+)">([\s\S]*?)<\/script>/g;

export function libraryBlocks(html) {
  return [...html.matchAll(BLOCK)].map(m => ({
    name: m[1], version: m[2], code: m[3], start: m.index, end: m.index + m[0].length,
  }));
}

export function withoutLibraries(html) {
  return html.replace(BLOCK, '');
}
