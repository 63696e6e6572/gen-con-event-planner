// Shared by the tests and scripts/inline-libraries.mjs.
// PLANNER_HTML=<file> and PLANNER_LIBRARIES=<file> point them at other copies,
// such as ones broken on purpose.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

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

// ---- The app itself, run in Node (BUG-7) ----
// loadApp() runs the app's own <script> from index.html with the built-in libraries, a small
// stand-in page and a stand-in localStorage. To reach App, it swaps the start-up line for one that
// hands App, Storage and Exports back. Nothing in index.html changes for the tests.
export const APP_BOOT = "document.addEventListener('DOMContentLoaded', () => App.init());";

const escapeText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// An element that accepts any property it is given. Its HTML is its innerHTML, then its children,
// then its text, so tests can read what a panel shows.
class FakeElement {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase(); this.children = []; this._html = ''; this.textContent = '';
    this.className = ''; this.id = ''; this.value = ''; this.disabled = false; this.style = {}; this.dataset = {};
    this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false };
    this.listeners = {};
  }
  get innerHTML() { return this._html; }
  set innerHTML(html) { this._html = String(html); this.children = []; }
  appendChild(child) { this.children.push(child); return child; }
  append(...kids) { kids.forEach(k => this.appendChild(k)); }
  querySelectorAll() { return []; }
  querySelector() { return null; }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); }
  setAttribute() {}
  removeAttribute() {}
  focus() {}
  click() { for (const fn of this.listeners.click || []) fn({ type: 'click', target: this, preventDefault() {} }); }
  remove() {}
  find(id) {
    for (const child of this.children) {
      if (!(child instanceof FakeElement)) continue;
      if (child.id === id) return child;
      const deeper = child.find(id);
      if (deeper) return deeper;
    }
    return null;
  }
  toHTML() {
    const inner = this._html + this.children.map(c => c.toHTML ? c.toHTML() : '').join('') + escapeText(this.textContent);
    if (this.tagName === '#FRAGMENT') return inner;
    const attrs = (this.id ? ` id="${this.id}"` : '') + (this.className ? ` class="${this.className}"` : '');
    return `<${this.tagName.toLowerCase()}${attrs}>${inner}</${this.tagName.toLowerCase()}>`;
  }
}

export function loadApp() {
  const html = readPlanner();
  const start = html.indexOf('<script>');
  const end = html.indexOf('</script>', start);
  const code = start === -1 ? '' : html.slice(start + '<script>'.length, end);
  if (!code.includes(APP_BOOT)) {
    throw new Error(`App start-up line not found in ${plannerPath()}: expected "${APP_BOOT}"`);
  }
  const elements = {};
  const storage = new Map();
  const downloads = [];
  const timers = [];
  // An element built as a real child is found in the page; one that only exists inside an HTML
  // string is a single stand-in per id, so repeated lookups get the same element, as in a browser.
  // Elements the app makes itself, only when the page has none: they are not in the stand-in page.
  const madeOnDemand = new Set(['backup-restore-input']);
  const document = {
    // Ids in madeOnDemand are null until the app makes them, as in a browser, so code that makes an
    // element only when it is missing (the restore file input) really does make it.
    getElementById: id => [...Object.values(elements), document.body].map(el => el.find(id)).find(Boolean)
      ?? (madeOnDemand.has(id) ? null : (elements[id] ??= Object.assign(new FakeElement(), { id }))),
    createElement: tag => new FakeElement(tag),
    createDocumentFragment: () => new FakeElement('#fragment'),
    addEventListener() {}, querySelectorAll: () => [], querySelector: () => null,
    body: new FakeElement('body'),
  };
  const context = vm.createContext({
    console, document,
    setTimeout: fn => { timers.push(fn); return timers.length; }, clearTimeout() {}, requestAnimationFrame: () => 0,
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k),
    },
    // Reads a test "file" ({ text }) at once, as the browser's FileReader would, later.
    FileReader: class { readAsText(file) { this.onload({ target: { result: file.text } }); } },
  });
  for (const block of libraryBlocks(html)) vm.runInContext(block.code, context, { filename: block.name });
  vm.runInContext(code.replace(APP_BOOT, 'globalThis.__planner = { App, Storage, Exports };'), context, { filename: plannerPath() });
  const { App, Storage, Exports } = context.__planner;
  Exports.download = (content, filename, mime) => downloads.push({ content, filename, mime });
  return {
    App, Storage, luxon: context.luxon, storage, downloads, document,
    panelHTML: () => document.getElementById('right-panel').toHTML(),
    runTimers: () => { while (timers.length) timers.shift()(); },
  };
}
