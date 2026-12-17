// Builds the outside libraries listed in vendor/libraries.json into index.html,
// between the "libraries:start" and "libraries:end" comments (TD-2).
//
//   node scripts/inline-libraries.mjs                       download each one from its address
//   node scripts/inline-libraries.mjs --source NAME=FILE    use a local file for that library
//
// It stops, and changes nothing, if any file's SHA-384 differs from vendor/libraries.json.
// To update a library: change its version, address and hash in vendor/libraries.json (check the
// hash against a second source, such as the npm package), run this, then run the tests.
import { readFileSync, writeFileSync } from 'node:fs';
import { plannerPath, readPlanner, readLibraries, sha384, LIBRARIES_START as START, LIBRARIES_END as END } from '../tests/helpers.mjs';

function fail(message) {
  console.error(`inline-libraries: ${message}. index.html was not changed.`);
  process.exit(1);
}

const sources = {};
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] !== '--source' || !args[i + 1]?.includes('=')) fail(`unknown argument "${args[i]}"`);
  const [name, file] = args[++i].split(/=(.*)/s);
  sources[name] = file;
}

const parts = [];
for (const lib of readLibraries()) {
  let bytes;
  if (sources[lib.name]) {
    bytes = readFileSync(sources[lib.name]);
  } else {
    const response = await fetch(lib.url);
    if (!response.ok) fail(`${lib.name}: ${lib.url} answered ${response.status}`);
    bytes = Buffer.from(await response.arrayBuffer());
  }
  const hash = sha384(bytes);
  if (hash !== lib.sha384) fail(`${lib.name}: hash ${hash} does not match vendor/libraries.json`);
  const code = bytes.toString('utf8');
  if (/<\/?script/i.test(code)) fail(`${lib.name}: contains "<script" or "</script"`);
  parts.push(`<!-- ${lib.name} ${lib.version}, ${lib.license} licence, from ${lib.url} -->\n`
    + `<script data-library="${lib.name}" data-version="${lib.version}">${code}</script>`);
  console.log(`${lib.name} ${lib.version}: ${bytes.length} bytes, hash matches`);
}

const html = readPlanner();
const start = html.indexOf(START);
const end = html.indexOf(END);
if (start === -1 || end < start) fail(`"${START}" and "${END}" not found in order`);

writeFileSync(plannerPath(), html.slice(0, start + START.length) + '\n' + parts.join('\n') + '\n' + html.slice(end));
console.log(`wrote ${plannerPath()}`);
